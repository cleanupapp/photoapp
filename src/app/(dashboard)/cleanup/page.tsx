"use client";

import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, Sparkles, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/utils/supabase/client";
import BeforeAfterCompare from "@/components/editor/BeforeAfterCompare";
import DashboardShell from "@/components/dashboard/DashboardShell";

const resizeImage = (file: File, maxWidth = 1024, maxHeight = 1024): Promise<File> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                if (!ctx) return reject("Canvas context null");

                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(new File([blob], file.name, { type: "image/jpeg", lastModified: Date.now() }));
                    } else {
                        reject("Canvas to Blob failed");
                    }
                }, "image/jpeg", 0.85); // 85% quality JPEG
            };
            img.onerror = () => reject("Image load failed");
            img.src = event.target?.result as string;
        };
        reader.onerror = () => reject("File read failed");
        reader.readAsDataURL(file);
    });
};

export default function CleanupPage() {
    const [file, setFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [theme, setTheme] = useState<'parisian' | 'city' | 'beach'>('parisian');

    const supabase = createClient();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);
            setOriginalUrl(URL.createObjectURL(acceptedFiles[0]));
            setEnhancedUrl(null);
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxFiles: 1
    });

    const processCleanup = async () => {
        if (!file) {
            setError("Please upload a photo first.");
            return;
        }

        setError(null);
        setIsProcessing(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            const userId = user?.id || 'public';

            // 1. Shrink the photo on the client instantly to kill network upload/download latency
            const compressedFile = await resizeImage(file);

            // 2. Upload the tiny photo to supabase storage 
            const fileName = `temp/${userId}/raw-${Date.now()}-${compressedFile.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;

            const { error: uploadError } = await supabase.storage
                .from('photos')
                .upload(fileName, compressedFile);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('photos')
                .getPublicUrl(fileName);

            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            // 2. Transmit to backend API for AI Cleanup
            const response = await fetch("/api/cleanup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    imageUrl: publicUrl,
                    theme: theme
                })
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Failed to process image");

            setEnhancedUrl(result.enhancedUrl);

        } catch (err: any) {
            setError(err.message || "Failed to process photo.");
            console.error("Cleanup Error:", err);
        } finally {
            setIsProcessing(false);
        }
    };

    const [loadingText, setLoadingText] = useState("Analyzing and Generating Studio Scene...");

    useEffect(() => {
        if (!isProcessing) return;

        const messages = [
            "Scanning Subject Anatomy...",
            "Designing Haute Couture Concepts...",
            "Rendering Cinematic Lighting...",
            "Applying Final Masterpiece Enhancements..."
        ];

        let i = 0;
        setLoadingText(messages[0]);

        const interval = setInterval(() => {
            i = (i + 1) % messages.length;
            setLoadingText(messages[i]);
        }, 10000);

        return () => clearInterval(interval);
    }, [isProcessing]);

    return (
        <DashboardShell>
            <div className="max-w-5xl mx-auto space-y-10 pb-16">
                <div className="text-center space-y-4 mb-10 pt-8">
                    <div className="inline-flex items-center justify-center p-4 bg-primary/5 rounded-full mb-2">
                        <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                    </div>
                    <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
                        1-Click Masterpiece
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Instantly transform raw product photos into breathtaking, professional high-end fashion editorial shots in seconds.
                    </p>
                </div>

                <Card className="border-border/50 shadow-2xl backdrop-blur-sm overflow-hidden">
                    <CardContent className="p-8">
                        {isProcessing ? (
                            <div className="relative rounded-2xl overflow-hidden border border-border/50 bg-background aspect-[4/5] max-h-[600px] w-full mx-auto flex flex-col items-center justify-center p-8 text-center">
                                {originalUrl && (
                                    <div className="absolute inset-0 opacity-10 filter blur-xl scale-110">
                                        <img src={originalUrl} className="w-full h-full object-cover" alt="Background Blur" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-b from-background/40 to-background/90" />

                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-24 h-24 relative mb-10">
                                        <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                                        <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]"></div>
                                        <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                                    </div>
                                    <h3 className="text-3xl font-display font-medium tracking-tight mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent animate-pulse">{loadingText}</h3>
                                    <p className="text-muted-foreground/80 text-lg max-w-md">This intricate 40-step generation process takes approximately 45 seconds to perfectly preserve identity and cast realistic lighting.</p>
                                </div>
                            </div>
                        ) : enhancedUrl && originalUrl ? (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <div className="flex items-center justify-between bg-muted/50 p-4 rounded-xl border border-border/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-green-500/10 rounded-full">
                                            <Sparkles className="w-5 h-5 text-green-500" />
                                        </div>
                                        <h3 className="text-xl font-medium tracking-tight">Masterpiece Complete</h3>
                                    </div>
                                    <div className="space-x-3">
                                        <Button variant="outline" size="lg" className="border-border/50 hover:bg-muted" onClick={() => {
                                            setFile(null);
                                            setOriginalUrl(null);
                                            setEnhancedUrl(null);
                                        }}>Enhance Another</Button>
                                        <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25" onClick={() => window.open(enhancedUrl, '_blank')}>
                                            Download High-Res
                                        </Button>
                                    </div>
                                </div>

                                <div className="h-[650px] bg-muted/30 rounded-2xl overflow-hidden border border-border/50 shadow-inner">
                                    <BeforeAfterCompare
                                        beforeUrl={originalUrl}
                                        afterUrl={enhancedUrl}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {!originalUrl ? (
                                    <div
                                        {...getRootProps()}
                                        className={`relative group border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 ${isDragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-border/60 hover:border-primary/50 hover:bg-muted/30"
                                            }`}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                                        <input {...getInputProps()} />
                                        <div className="w-20 h-20 bg-background border border-border shadow-sm rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                                            <UploadCloud className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors" />
                                        </div>
                                        <h3 className="text-2xl font-medium tracking-tight mb-2">Drag & drop your raw photo</h3>
                                        <p className="text-muted-foreground">Upload a clear photo to begin the luxury transformation</p>
                                        <div className="mt-6 flex justify-center gap-2 text-xs font-medium text-muted-foreground/60">
                                            <span className="bg-muted px-2 py-1 rounded-md">JPG</span>
                                            <span className="bg-muted px-2 py-1 rounded-md">PNG</span>
                                            <span className="bg-muted px-2 py-1 rounded-md">WEBP</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex bg-muted/40 p-5 rounded-2xl items-center justify-between border border-border/50 shadow-sm backdrop-blur-sm">
                                            <div className="flex items-center gap-5">
                                                <div className="w-20 h-20 rounded-xl overflow-hidden border border-border/50 shadow-sm">
                                                    <img src={originalUrl} className="w-full h-full object-cover" alt="Upload Preview" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-lg tracking-tight mb-1">{file?.name}</p>
                                                    <div className="flex items-center text-sm text-muted-foreground">
                                                        <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2"></span>
                                                        Ready for luxury transformation
                                                    </div>
                                                </div>
                                            </div>
                                            <Button variant="ghost" onClick={() => { setFile(null); setOriginalUrl(null); }} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                                                Change Photo
                                            </Button>
                                        </div>

                                        {error && (
                                            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3 animate-in slide-in-from-top-2">
                                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                                {error}
                                            </div>
                                        )}

                                        <div className="flex bg-muted/30 p-2 rounded-xl mb-4 max-w-xl mx-auto relative z-10 w-full overflow-x-auto snap-x">
                                            <button
                                                onClick={() => setTheme('parisian')}
                                                className={`flex-1 min-w-[140px] py-3 px-4 rounded-lg font-medium text-sm transition-all duration-300 snap-center ${theme === 'parisian' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                                            >
                                                Parisian Couture
                                            </button>
                                            <button
                                                onClick={() => setTheme('city')}
                                                className={`flex-1 min-w-[140px] py-3 px-4 rounded-lg font-medium text-sm transition-all duration-300 snap-center ${theme === 'city' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                                            >
                                                Soho Casual
                                            </button>
                                            <button
                                                onClick={() => setTheme('beach')}
                                                className={`flex-1 min-w-[140px] py-3 px-4 rounded-lg font-medium text-sm transition-all duration-300 snap-center ${theme === 'beach' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                                            >
                                                Tropical Beach
                                            </button>
                                        </div>

                                        <Button
                                            onClick={processCleanup}
                                            disabled={!file}
                                            className="w-full h-16 text-lg font-medium rounded-xl bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 shadow-lg shadow-primary/20 transition-all hover:scale-[1.01]"
                                            size="lg"
                                        >
                                            <Sparkles className="w-6 h-6 mr-3" /> Generate Masterpiece <ArrowRight className="w-5 h-5 ml-3 opacity-70" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardShell>
    );
}
