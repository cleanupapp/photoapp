import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { fal } from '@fal-ai/client';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
    try {
        console.log('--- E-COMMERCE BACKGROUND GENERATION PIPELINE START ---');

        const supabase = await createClient();

        const authHeader = req.headers.get('authorization');
        let sessionToken = undefined;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            sessionToken = authHeader.split(' ')[1];
        }

        const { data: { user } } = await (sessionToken ? supabase.auth.getUser(sessionToken) : supabase.auth.getUser());

        if (!user) {
            console.error("API ROUTE: user is null, returning 401 Unauthorized.");
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { imageUrl, prompt, scene, model } = body;

        const modelUrl = model?.safetensors_url || body.modelUrl;
        const triggerWord = model?.trigger_word || body.triggerWord;

        console.log("Original Image URL:", imageUrl);
        console.log("Requested Background Scene:", scene || prompt);
        console.log("Custom LoRA Model URL:", modelUrl ? "Provided" : "None");

        if (!imageUrl) {
            return NextResponse.json({ error: 'imageUrl is required' }, { status: 400 });
        }

        console.log(`Step 1: Sending to Fal.ai Pipeline... (LoRA: ${modelUrl ? 'Yes' : 'No'})`);
        const aiStart = Date.now();
        let result: any;

        if (modelUrl) {
            // EasyPhoto Architecture: Inject the custom LoRA into the FLUX Dev model
            const finalPrompt = `${triggerWord ? triggerWord + ' ' : ''}${prompt || scene || "A clean, minimalist white photography studio, professional product photography"}`;
            console.log("FLUX Dev Image-to-Image Prompt:", finalPrompt);

            // @ts-ignore - Fal SDK definitions frequently lag behind active API params
            result = await fal.subscribe("fal-ai/flux-lora", {
                input: {
                    image_url: imageUrl,
                    prompt: finalPrompt,
                    strength: 0.85, // Strong enough to change background & lighting, preserves general shape
                    loras: [{ path: modelUrl, scale: 1.0 }],
                    enable_safety_checker: false
                } as any,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        console.log("Fal.ai FLUX Dev LoRA Status: In Progress...");
                    }
                },
            });
        } else {
            // Fallback: Instant Zero-Shot Background Replacement
            // @ts-ignore - Fal SDK definitions frequently lag behind active API params
            result = await fal.subscribe("fal-ai/image-apps-v2/product-photography", {
                input: {
                    image_url: imageUrl, // Fixed: The V2 endpoint uses image_url, not product_image_url
                    prompt: prompt || scene || "A clean, minimalist white photography studio, professional product photography",
                    enable_safety_checker: false
                } as any,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        console.log("Fal.ai Product Photography Status: In Progress...");
                    }
                },
            });
        }

        console.log(`Fal.ai generation complete in ${(Date.now() - aiStart) / 1000}s`);

        if (!result || !result.images || !result.images[0]?.url) {
            console.error("FAILED RESULT:", result);
            throw new Error("Fal.ai returned an empty or invalid response.");
        }

        const generatedImageUrl = result.images[0].url;

        // Step 2: Download the generated composite
        console.log(`Step 2: Processing generated composite from Fal.ai...`);
        const imageRes = await fetch(generatedImageUrl);
        if (!imageRes.ok) {
            throw new Error(`Failed to download image from Fal.ai: ${imageRes.statusText}`);
        }
        const imageBufferRaw = await imageRes.arrayBuffer();
        const imageBuffer = Buffer.from(imageBufferRaw);

        // Step 3: Upload to Supabase via Admin Client
        const generatedFileName = `backgrounds/${user.id}/${Date.now()}-scene.png`;

        console.log(`Starting Supabase Upload via Admin SDK: ${imageBuffer.length / 1024 / 1024} MB...`);

        const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rdqlhxntvbwoducikxip.supabase.co';
        const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkcWxoeG50dmJ3b2R1Y2lreGlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0Mzk3OCwiZXhwIjoyMDg4MzE5OTc4fQ.8eHGHH8j2eT3c_xmP7KAxdhbRYpF1-iap3DmVgdg-Zc';

        // Use the admin service role to bypass the strictly restricted Bucket Insert policies
        const supabaseAdmin = require('@supabase/supabase-js').createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

        const { error: uploadError } = await supabaseAdmin.storage
            .from('photos')
            .upload(generatedFileName, imageBuffer, {
                contentType: 'image/png'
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
        console.error('Critical Error in /api/background:', error);

        if (error.body) {
            console.error('Fal.ai API Error Body:', JSON.stringify(error.body, null, 2));
        }

        return NextResponse.json(
            { success: false, error: error.message || 'Unknown processing error' },
            { status: 500 }
        );
    }
}
