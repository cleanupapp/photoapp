import fetch from "node-fetch";

async function run() {
    console.log("Triggering 15:45Z /api/generate architecture...");
    const payload = {
        imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=100&w=4000",
        prompt: "Make it look professional",
        preset: "editorial",
        model: { safetensors_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f" }
    };
    
    try {
        const res = await fetch("http://localhost:3000/api/generate", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                // Hitting the real Supabase Auth to verify no 500s.
                "Authorization": "Bearer FAKE_TOKEN_123" 
            },
            body: JSON.stringify(payload)
        });
        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Response:", text.substring(0, 500));
    } catch (e) {
        console.error("Crash locally:", e.message);
    }
}
run();
