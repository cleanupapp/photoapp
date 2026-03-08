"use client";
'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Image as ImageIcon, CheckCircle2, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';

export default function ImageUploader() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<string>('1:1');
    const [brandKit, setBrandKit] = useState<string>('luxury');
    const [isUploading, setIsUploading] = useState(false);
    const [resultImage, setResultImage] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const selected = acceptedFiles[0];
            setFile(selected);
            const objectUrl = URL.createObjectURL(selected);
            setPreview(objectUrl);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.webp']
        },
        maxFiles: 1
    });

    const clearFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFile(null);
        if (preview) {
            URL.revokeObjectURL(preview);
            setPreview(null);
        }
        setResultImage(null);
    };

    const handleUploadAndProcess = async () => {
        if (!file) return;
        setIsUploading(true);
        const supabase = createClient();

        try {
            // Generate a unique filename
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('product-images')
                .upload(fileName, file);

            if (uploadError) {
                console.error('Error uploading image:', uploadError);
                alert('Error uploading image. Please check your Supabase configuration.');
                setIsUploading(false);
                return;
            }

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('product-images')
                .getPublicUrl(fileName);

            console.log('Successfully uploaded image. Public URL:', publicUrl);

            const { data: { session } } = await supabase.auth.getSession();

            // 2. Send data to our AI API Route
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                credentials: 'include',
                body: JSON.stringify({
                    publicUrl,
                    aspectRatio,
                    brandKit
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to generate image');
            }

            console.log('AI Pipeline Success:', result);
            setResultImage(result.generatedUrl);

        } catch (error: any) {
            console.error('Unexpected error during upload:', error);
            alert(`An unexpected error occurred: ${error.message}`);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="w-full">
            <AnimatePresence mode="wait">
                {resultImage ? (
                    <motion.div
                        key="result"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="rounded-3xl border border-white/10 glass-panel p-6 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-pink-500/10 rounded-full blur-[100px] pointer-events-none" />
                        <div className="flex flex-col items-center justify-center space-y-8 relative z-10 w-full py-6 md:py-10">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mb-2">
                                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                                </div>
                                <span className="text-2xl font-bold text-white tracking-tight">Generation Complete!</span>
                                <p className="text-neutral-400 text-sm">Your product is ready for the storefront.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 w-full max-w-4xl px-4">
                                <div className="space-y-3 flex flex-col items-center">
                                    <h4 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Original</h4>
                                    <div className="w-full aspect-square rounded-2xl overflow-hidden bg-black/50 border border-white/5 opacity-80">
                                        <img src={preview!} alt="Original" className="w-full h-full object-contain" />
                                    </div>
                                </div>
                                <div className="space-y-3 flex flex-col items-center">
                                    <h4 className="text-xs font-medium text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                                        <ImageIcon className="w-4 h-4" /> Studio Upgrade
                                    </h4>
                                    <div className="w-full aspect-square rounded-2xl overflow-hidden bg-black/50 border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.2)] relative group">
                                        <img src={resultImage} alt="Generated" className="w-full h-full object-cover" />

                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 backdrop-blur-sm">
                                            <a
                                                href={resultImage}
                                                target="_blank"
                                                rel="noreferrer"
                                                download={`cleanup-${Date.now()}.png`}
                                                className="px-6 py-3 bg-white text-black rounded-full font-medium hover:scale-105 transition-transform flex items-center gap-2"
                                            >
                                                <UploadCloud className="w-4 h-4 rotate-180" />
                                                Download High-Res
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 w-full max-w-md">
                                <Button
                                    onClick={() => { setFile(null); setPreview(null); setResultImage(null); }}
                                    className="w-full h-14 rounded-xl relative overflow-hidden group bg-white/5 border border-white/10 hover:bg-white/10"
                                >
                                    <span className="relative z-10 text-white font-medium text-base">
                                        Process Another Photo
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ) : !file ? (
                    <motion.div
                        key="dropzone"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.3 }}
                        {...(getRootProps() as any)}
                        className={`
              relative overflow-hidden rounded-3xl border border-white/5 p-12
              flex flex-col items-center justify-center gap-6 cursor-pointer
              transition-all duration-500 ease-out group
              ${isDragActive
                                ? 'bg-indigo-500/10 shadow-[0_0_50px_rgba(99,102,241,0.2)]'
                                : 'glass-panel hover:bg-white/[0.03] hover:shadow-2xl'
                            }
            `}
                    >
                        {/* Shimmer Border Effect */}
                        <div className="absolute inset-0 rounded-3xl p-[1px] bg-gradient-to-br from-white/20 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                        <input {...getInputProps()} />

                        {/* Glow effect behind icon icon */}
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${isDragActive ? 'scale-150 opacity-100' : 'scale-100 opacity-50 group-hover:opacity-100'}`} />

                        <div className={`p-5 rounded-2xl glass-panel relative z-10 ${isDragActive ? 'scale-110 shadow-[0_0_30px_rgba(99,102,241,0.4)]' : 'scale-100'} transition-all duration-500 ease-out flex items-center justify-center`}>
                            <UploadCloud className={`w-8 h-8 transition-colors duration-300 ${isDragActive ? 'text-white' : 'text-neutral-400 group-hover:text-white'}`} />
                        </div>

                        <div className="text-center relative z-10">
                            <h3 className="text-xl font-semibold text-white mb-2">
                                {isDragActive ? 'Drop image here' : 'Select a photo'}
                            </h3>
                            <p className="text-neutral-400 text-sm max-w-[260px] mx-auto">
                                Drag and drop your product photo here, or click to browse. Max 10MB.
                            </p>
                        </div>

                        <Button variant="secondary" className="relative z-10 rounded-full bg-white text-black hover:bg-neutral-200 pointer-events-none shadow-[0_0_20px_rgba(255,255,255,0.1)] px-6">
                            Browse Files
                        </Button>
                    </motion.div>
                ) : (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="rounded-3xl border border-white/10 glass-panel p-6 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
                        <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
                            <div className="relative w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden bg-black/50 border border-white/5 group shadow-inner">
                                {preview && (
                                    <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                                )}
                                <button
                                    onClick={clearFile}
                                    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="w-full md:w-1/2 flex flex-col h-full space-y-6">
                                <div>
                                    <div className="flex items-center gap-2 text-indigo-400 mb-2">
                                        <CheckCircle2 className="w-5 h-5" />
                                        <span className="text-sm font-medium">Ready to process</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-1 truncate">{file.name}</h3>
                                    <p className="text-neutral-400 text-sm">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                                    </p>
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-5 backdrop-blur-md">
                                        <div>
                                            <h4 className="text-xs uppercase tracking-wider font-semibold text-neutral-500 mb-3">Aspect Ratio</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {['1:1', '4:5', '16:9'].map((ratio) => (
                                                    <button
                                                        key={ratio}
                                                        onClick={() => setAspectRatio(ratio)}
                                                        className={`px-4 py-2 text-xs font-medium rounded-xl border transition-all ${aspectRatio === ratio
                                                            ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                                                            : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10'
                                                            }`}
                                                    >
                                                        {ratio === '1:1' ? '1:1 (Shopify)' : ratio === '4:5' ? '4:5 (IG)' : ratio}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full" />

                                        <div>
                                            <h4 className="text-xs uppercase tracking-wider font-semibold text-neutral-500 mb-3">Brand Kit Environment</h4>
                                            <select
                                                value={brandKit}
                                                onChange={(e) => setBrandKit(e.target.value)}
                                                className="w-full bg-black/50 border border-white/10 text-sm text-neutral-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/50 outline-none backdrop-blur-md appearance-none hover:border-white/20 transition-colors cursor-pointer"
                                                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23a3a3a3' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                                            >
                                                <option value="luxury">Luxury Studio (Dark Marble)</option>
                                                <option value="kitchen">Modern Kitchen</option>
                                                <option value="outdoor">Natural Outdoor</option>
                                                <option value="office">Minimalist Office</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    onClick={handleUploadAndProcess}
                                    disabled={isUploading}
                                    className="w-full h-14 rounded-xl relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-90 group-hover:opacity-100 transition-opacity" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                    <span className="relative z-10 text-white font-medium text-base tracking-wide shadow-sm flex items-center justify-center gap-2">
                                        {isUploading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Uploading...
                                            </>
                                        ) : (
                                            'Clean Up Photo'
                                        )}
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
