import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { fal } from '@fal-ai/client';
import sizeOf from 'image-size';

// Set max duration for Vercel/Next.js Serverless Function
export const maxDuration = 60;

export async function POST(req: NextRequest) {
    try {
        console.log('--- AI GENERATION PIPELINE START (ZERO-SHOT) ---');

        const supabase = await createClient();

        const authHeader = req.headers.get('authorization');
        let sessionToken = undefined;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            sessionToken = authHeader.split(' ')[1];
        }

        // Use the explicit bearer token if provided, otherwise fallback to cookies
        const { data: { user }, error: userError } = await (sessionToken ? supabase.auth.getUser(sessionToken) : supabase.auth.getUser());

        if (userError) {
            console.error("API ROUTE: User auth error:", userError.message);
        }

        if (!user) {
            console.error("API ROUTE: user is null, returning 401 Unauthorized.");
            return NextResponse.json({ error: 'Unauthorized (No Session Found)' }, { status: 401 });
        }

        const body = await req.json();
        const { imageUrl, prompt: frontendPrompt, settings, preset, model } = body;

        console.log("Enhancing image URL:", imageUrl);
        console.log("Injected Reference Face:", model?.model_name || "None");

        if (!imageUrl) {
            return NextResponse.json({ error: 'imageUrl is required' }, { status: 400 });
        }

        let finalPrompt = "";
        let finalStrength = 0.45;
        let finalConditioningScale = 0.60;
        let finalControlNet = "https://huggingface.co/XLabs-AI/flux-controlnet-depth-v3/blob/main/flux-depth-controlnet-v3.safetensors";

        // Standard Enhancement: Preserve existing outfit
        const presetPrompts: Record<string, string> = {
            "natural": "High-end natural beauty photograph, perfect flawless skin texture, subtle makeup, glowing complexion, bright airy studio lighting, professional fashion photography, 8k resolution",
            "editorial": "Vogue magazine editorial photograph, flawless model, striking high-fashion makeup, dramatic moody studio lighting, highly stylized, elegant, cinematic atmosphere, 8k",
            "commercial": "High-end commercial advertising photograph, perfectly smooth skin, bright flawless lighting, approachable but luxurious styling, crisp focus, 8k resolution",
            "highfashion": "High fashion runway avant-garde editorial photograph, flawless skin, striking geometric makeup, deep dramatic shadows, intense cinematic mood lighting",
            "ecommerce": "Clean e-commerce model photography, perfect evenly lit skin, flawless makeup, very bright ring lighting, completely neutral studio setup"
        };
        const baseStyle = presetPrompts[preset?.id || preset] || presetPrompts["editorial"];

        // We do not mention the person's identity in the image-to-image prompt if we are doing a Zero-Shot swap later.
        // We just focus on preserving the structure and enhancing the scene.
        finalPrompt = `Enhance this image. Strictly preserve the original subject's body, posture, and clothing. Enhance the lighting, styling, and background creatively. Requirements: photorealistic, ultra-detailed textures, accurate color grading, 8k resolution quality, DSLR photography, realistic depth of field. Additional Style: ${baseStyle}. ${frontendPrompt ? `\n\nSpecific UI Requested Adjustments: ${frontendPrompt}` : ''}`;

        const aiStart = Date.now();
        let imageSizeParam: any = { width: 768, height: 1024 };

        try {
            const aspectRes = await fetch(imageUrl);
            const aspectBuffer = Buffer.from(await aspectRes.arrayBuffer());
            const dimensions = sizeOf(aspectBuffer);
            if (dimensions && dimensions.width && dimensions.height) {
                let w = dimensions.width;
                let h = dimensions.height;
                const maxArea = 1024 * 1024;
                if (w * h > maxArea) {
                    const scale = Math.sqrt(maxArea / (w * h));
                    w = Math.floor(w * scale);
                    h = Math.floor(h * scale);
                }
                w = Math.round(w / 32) * 32;
                h = Math.round(h / 32) * 32;
                imageSizeParam = { width: w, height: h };
            }
        } catch (e) {
            console.warn("Could not determine image dimensions. Defaulting to 768x1024.");
        }

        const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const supabaseAdmin = require('@supabase/supabase-js').createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_KEY);

        // STAGE 1: Enhance the Scene / Body Background (Preserve pose)
        const i2iInput: any = {
            image_url: imageUrl,
            prompt: finalPrompt,
            image_size: imageSizeParam,
            strength: finalStrength,
            num_inference_steps: 30,
            enable_safety_checker: false,
            sync_mode: false, // CRITICAL: Must be false so we get an HTTPS URL, not a Base64 string that crashes Stage 2
            controlnets: [
                {
                    path: finalControlNet,
                    control_image_url: imageUrl,
                    conditioning_scale: finalConditioningScale
                }
            ]
        };

        console.log(`Step 1: Enhancing Base Image via [fal-ai/flux-general/image-to-image]...`);
        const i2iOutput: any = await fal.subscribe("fal-ai/flux-general/image-to-image", {
            input: i2iInput,
            logs: true
        });

        if (!i2iOutput || (!i2iOutput.images && !i2iOutput.data?.images)) {
            throw new Error("Fal.ai returned an empty response during Scene generation.");
        }

        let currentGeneratedUrl = i2iOutput.images ? i2iOutput.images[0].url : i2iOutput.data?.images[0]?.url;

        // STAGE 2: Zero-Shot Face Swap (If Model is selected)
        if (model && model.safetensors_url) {
            console.log(`Step 2: Reference Face mapped! Applying Zero-Shot Face Swap via [fal-ai/face-swap]...`);

            const swapInput = {
                swap_image_url: model.safetensors_url, // The user's uploaded reference face
                base_image_url: currentGeneratedUrl,   // The freshly enhanced body/scene 
                workflow_type: "user_hair",
                upscale: true
            };

            const swapOutput: any = await fal.subscribe("fal-ai/face-swap", {
                input: swapInput,
                logs: true
            });

            if (swapOutput && swapOutput.image && swapOutput.image.url) {
                currentGeneratedUrl = swapOutput.image.url;
            } else if (swapOutput && swapOutput.data && swapOutput.data.image && swapOutput.data.image.url) {
                currentGeneratedUrl = swapOutput.data.image.url;
            } else {
                console.error("Failed to swap face, falling back to enhanced image.", swapOutput);
            }
        } else {
            console.log(`Step 2: Skipped (No Face Reference selected).`);
        }

        console.log(`Fal.ai generation complete in ${(Date.now() - aiStart) / 1000}s`);

        if (!currentGeneratedUrl) {
            throw new Error("No URL returned from Fal.ai.");
        }

        // STAGE 3: Download & Upload to Supabase 
        console.log(`Step 3: Downloading generated image from Fal.ai URL: ${currentGeneratedUrl}`);
        const imageRes = await fetch(currentGeneratedUrl);
        if (!imageRes.ok) {
            throw new Error(`Failed to download image from Fal.ai: ${imageRes.statusText}`);
        }

        const imageBufferRaw = await imageRes.arrayBuffer();
        const imageBuffer = Buffer.from(imageBufferRaw);

        const generatedFileName = `${user.id}/${Date.now()}-enhanced.jpg`;

        console.log(`Starting Supabase Upload via Admin SDK: ${(imageBuffer.length / 1024 / 1024).toFixed(2)} MB...`);

        const { error: uploadError } = await supabaseAdmin.storage
            .from('photos')
            .upload(generatedFileName, imageBuffer, {
                contentType: 'image/jpeg'
            });

        if (uploadError) {
            console.error("Storage upload strict fail:", uploadError);
            throw new Error(uploadError.message || 'Failed to save generated image to storage.');
        }

        const { data: { publicUrl: newPublicUrl } } = supabaseAdmin.storage
            .from('photos')
            .getPublicUrl(generatedFileName);

        console.log(`Supabase Upload Complete. Final URL: ${newPublicUrl}`);

        return NextResponse.json({
            success: true,
            enhancedUrl: newPublicUrl
        });

    } catch (error: any) {
        console.error('Critical Error in /api/generate:', error);

        if (error.body) {
            console.error('Fal.ai API Error Body:', JSON.stringify(error.body, null, 2));
        }

        if (error.message && (error.message.toLowerCase().includes('nsfw') || error.message?.toLowerCase().includes('safety'))) {
            return NextResponse.json(
                { success: false, error: "The AI safety filter blocked the generation. Try a less revealing photo or a less intense preset." },
                { status: 422 }
            );
        }

        let errorMsg = error.message || 'Unknown processing error';
        if (error.body && error.body.detail) {
            errorMsg = typeof error.body.detail === 'string' ? error.body.detail : JSON.stringify(error.body.detail);
        }

        return NextResponse.json(
            { success: false, error: errorMsg },
            { status: error.status || 500 }
        );
    }
}
