/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            { protocol: "https", hostname: "mbbzowtqksmwwkrdqeqo.supabase.co" },
            { protocol: "https", hostname: "replicate.delivery" },
            { protocol: "https", hostname: "v3b.fal.media" },
        ],
    },
    // Server functions can run up to 300 seconds (handled in API route now)
    serverExternalPackages: ["sharp"],
};

export default nextConfig;
