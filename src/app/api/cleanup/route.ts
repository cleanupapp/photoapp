import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import Replicate from 'replicate';
import sharp from 'sharp';
import { fal } from "@fal-ai/client";

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
    try {
        console.log(`[Clean Up API - BRIA] --- NEW REQUEST INITIATED ---`);
        const supabase = await createClient();

        console.log(`[Clean Up API] Authenticating...`);
        const authHeader = req.headers.get('authorization');
        let sessionToken = undefined;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            sessionToken = authHeader.split(' ')[1];
        }

        const { data: { user }, error: authError } = await (sessionToken ? supabase.auth.getUser(sessionToken) : supabase.auth.getUser());

        if (authError || !user) {
            console.error(`[Clean Up API] Unauthorized Session`);
            return NextResponse.json({ error: 'Unauthorized Session' }, { status: 401 });
        }

        const body = await req.json();
        const { imageUrl, theme = 'parisian' } = body;

        if (!imageUrl) {
            return NextResponse.json({ error: "No image provided for cleanup." }, { status: 400 });
        }

        console.log(`[Clean Up API] Starting BRIA Processing for photo: ${imageUrl}`);

        console.log(`[Clean Up API] Handling original photo to assess dimensions...`);
        let originalBuffer: Buffer;
        if (imageUrl.startsWith('data:')) {
            const base64Data = imageUrl.split(',')[1];
            originalBuffer = Buffer.from(base64Data, 'base64');
        } else {
            const imageRes = await fetch(imageUrl);
            const buf = await imageRes.arrayBuffer();
            originalBuffer = Buffer.from(buf);
        }
        const falFile = new File([new Uint8Array(originalBuffer)], "upload.jpg", { type: "image/jpeg" });
        const falImageUrl = await fal.storage.upload(falFile);

        const metadata = await sharp(originalBuffer).metadata();
        const origWidth = metadata.width || 1024;
        const origHeight = metadata.height || 1024;

        console.log(`[Clean Up API] Stage 1: Midjourney-Style Base Generation [Theme: ${theme}]`);
        const aiStart = Date.now();

        const prompts: Record<string, string> = {
            parisian: "Award-winning high-fashion editorial photograph, gorgeous supermodel wearing breathtaking haute couture luxury designer clothing, posing confidently with an elegant posture. Standing inside a spectacular opulent Parisian penthouse with tall floor-to-ceiling windows, bright sunbeams, crystal chandeliers. Masterpiece, photorealistic, 8k resolution, cinematic studio lighting, highly detailed, Vogue magazine cover.",
            city: "Candid award-winning street style photography, gorgeous model wearing effortlessly chic casual clothing, stylish but approachable everyday outfit (e.g. designer denim, nice jacket or premium knitwear), posing naturally. Standing on a vibrant sunlit street in Soho New York or London, shallow depth of field, beautiful bokeh, sunny daylight, cinematic 35mm lens, masterpiece, photorealistic, 8k resolution, highly detailed.",
            beach: "Award-winning swimwear and resort wear fashion photography, gorgeous model wearing elegant high-end chic summer clothing or premium swimwear, facing the camera directly, clear visible face, medium portrait shot, posing confidently on a pristine white sand tropical beach. Crystal clear turquoise water, bright sunny day, perfect tan glowing skin, palm trees in the background, cinematic golden hour lighting, masterpiece, 8k resolution, highly detailed, Vogue summer editorial."
        };

        const targetPrompt = prompts[theme] || prompts['parisian'];

        const i2iInput: any = {
            image_url: falImageUrl,
            prompt: targetPrompt,
            strength: 0.90, // Massive transformation: drastically alters clothes, posture, and background
            num_inference_steps: 40, // Ultra-high quality
            enable_safety_checker: false,
            sync_mode: false // CRITICAL: Stop proxy connection from dropping early
        };

        const output: any = await fal.subscribe("fal-ai/flux-general/image-to-image", {
            input: i2iInput
        });

        let newBodyUrl = output.image?.url || output.data?.image?.url || output.images?.[0]?.url || output.data?.images?.[0]?.url;

        if (!newBodyUrl) {
            throw new Error(`Failed to generate Midjourney-style base from Fal. Response: ${JSON.stringify(output)}`);
        }
        console.log(`[Clean Up API] Phase 1 Generation complete in ${(Date.now() - aiStart) / 1000}s.`);

        console.log(`[Clean Up API] Stage 2: Face-Swap Enhancement to restore exact identity...`);
        const swapStart = Date.now();
        let swapOutput: any;

        try {
            swapOutput = await fal.subscribe("fal-ai/face-swap", {
                input: {
                    swap_image_url: falImageUrl,
                    base_image_url: newBodyUrl,
                    workflow_type: "user_hair",
                    upscale: true,
                    sync_mode: false // CRITICAL: Stop proxy connection from dropping early
                }
            });
        } catch (swapError: any) {
            console.error(`[Clean Up API] Face Swap Failed:`, swapError.message || swapError);
            if (swapError.message?.includes('Unprocessable Entity') || swapError.status === 422) {
                throw new Error("The AI generated a beautiful scene, but could not detect a clear face to swap your identity onto. Please click Generate again to reroll the composition.");
            }
            throw swapError;
        }

        let finalImageUrl = swapOutput.image?.url || swapOutput.data?.image?.url || swapOutput.images?.[0]?.url || swapOutput.data?.images?.[0]?.url;

        if (!finalImageUrl) {
            throw new Error(`Failed to extract face-swap image URL from Fal response: ${JSON.stringify(swapOutput)}`);
        }
        console.log(`[Clean Up API] Phase 2 Face Swap complete in ${(Date.now() - swapStart) / 1000}s.`);

        console.log(`[Clean Up API] Downloading final composite and resizing perfectly to ${origWidth}x${origHeight} for UI Slider...`);
        const finalRes = await fetch(finalImageUrl);
        const finalBufRaw = Buffer.from(await finalRes.arrayBuffer());

        const resizedFinalBuffer = await sharp(finalBufRaw)
            .resize(origWidth, origHeight, { fit: 'cover' })
            .jpeg({ quality: 95 })
            .toBuffer();

        console.log(`[Clean Up API] Uploading resulting binary to Supabase Storage...`);
        const fileName = `cleanup-${Date.now()}.jpg`;
        const filePath = `temp/${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from("photos").upload(filePath, resizedFinalBuffer, {
            contentType: 'image/jpeg',
            upsert: true
        });

        if (uploadError) {
            throw new Error(`Supabase storage upload failed: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage.from("photos").getPublicUrl(filePath);
        console.log(`[Clean Up API] Successfully generated pristine luxury composite: ${urlData.publicUrl}`);

        console.log(`[Clean Up API] Finding or creating '1-Click Cleanups' project for user gallery.`);
        let { data: project } = await supabase.from('projects').select('id').eq('user_id', user.id).eq('name', '1-Click Cleanups').single();
        if (!project) {
            const { data: newProject } = await supabase.from('projects').insert({
                user_id: user.id,
                name: '1-Click Cleanups',
                description: 'Automated gallery for 1-Click Clean Up tool creations'
            }).select('id').single();
            project = newProject;
        }

        if (project) {
            console.log(`[Clean Up API] Saving photo to database under project ${project.id}.`);
            await supabase.from('photos').insert({
                project_id: project.id,
                user_id: user.id,
                original_url: urlData.publicUrl,
                file_name: `cleanup-${theme}-${Date.now()}.jpg`,
                status: 'enhanced'
            });
        }

        return NextResponse.json({
            success: true,
            enhancedUrl: urlData.publicUrl
        });

    } catch (error: any) {
        console.error('Error in /api/cleanup [POST]:', error);
        return NextResponse.json({ error: error.stack || error.message || "An unexpected error occurred during rendering." }, { status: 500 });
    }
}
