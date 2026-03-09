import { fal } from "@fal-ai/client";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function test() {
    try {
        console.log("Testing Beach Prompt...");
        const output = await fal.subscribe("fal-ai/flux-general/image-to-image", {
            input: {
                image_url: "https://demo.vercel.store/_next/image?url=https%3A%2F%2Fcdn.shopify.com%2Fs%2Ffiles%2F1%2F0754%2F3727%2F7491%2Ffiles%2Ft-shirt-1.png&w=1080&q=75",
                prompt: "Award-winning swimwear and resort wear fashion photography, gorgeous model wearing elegant high-end chic summer clothing or premium swimwear, posing confidently on a pristine white sand tropical beach. Crystal clear turquoise water, bright sunny day, perfect tan glowing skin, palm trees in the background, cinematic golden hour lighting, masterpiece, 8k resolution, highly detailed, Vogue summer editorial.",
                strength: 0.90,
                num_inference_steps: 40,
                enable_safety_checker: false,
                sync_mode: false
            }
        });
        console.log("Success");
    } catch (e: any) {
        console.error("Failed:", e.message);
        if (e.body) console.error("Body:", JSON.stringify(e.body, null, 2));
    }
}
test();
