"use client";

import { useEffect, useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/utils/supabase/client";

interface AIModel {
    id: string;
    model_name: string;
    trigger_word: string;
    status: string;
    safetensors_url: string | null;
    created_at: string;
}

export default function ModelsPage() {
    const [models, setModels] = useState<AIModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Form State
    const [modelName, setModelName] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [error, setError] = useState<string | null>(null);

    const supabase = createClient();

    useEffect(() => {
        fetchModels();
    }, []);

    const fetchModels = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const res = await fetch("/api/models", {
                headers: {
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                }
            });
            if (res.ok) {
                const data = await res.json();
                if (data.models) {
                    setModels(data.models);
                }
            }
        } catch (err) {
            console.error("Failed to fetch models", err);
        } finally {
            setLoading(false);
        }
    };

    const uploadReferenceAndSave = async () => {
        if (!modelName || files.length === 0) {
            setError("Please provide a name and 1 clear face photograph.");
            return;
        }
        setError(null);
        setIsSaving(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            const userId = user?.id || 'public';

            // 1. Upload the single best reference file to supabase storage
            const file = files[0];
            const fileName = `temp/${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;

            const { error: uploadError } = await supabase.storage
                .from('photos')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('photos')
                .getPublicUrl(fileName);

            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            // 2. Instantly create the Zero-Shot Face Identity
            const response = await fetch("/api/models", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    modelName,
                    triggerWord: "face",
                    imageUrls: [publicUrl]
                })
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error);

            // Reset form and reload models
            setFiles([]);
            setModelName("");
            fetchModels();

        } catch (err: any) {
            setError(err.message || "Failed to save identity.");
        } finally {
            setIsSaving(false);
        }
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        // Since we only need 1 reference photo, we restrict it to the first dropped file
        setFiles([acceptedFiles[0]]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxFiles: 1
    });

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-display font-bold">My AI Faces</h1>
                <p className="text-muted-foreground mt-2">Create instant digital identities to use in your photo generations. No paid training required.</p>
            </div>

            <Card className="border-border">
                <CardContent className="p-6 space-y-6">
                    <div>
                        <h3 className="text-lg font-medium">Add a New Face</h3>
                        <p className="text-sm text-muted-foreground">Upload 1 clear, high-quality photograph of the subject's face looking at the camera.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Face Name</label>
                            <Input placeholder="e.g. John's Headshot" value={modelName} onChange={e => setModelName(e.target.value)} />
                        </div>
                    </div>

                    <div
                        {...getRootProps()}
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-border/80 hover:bg-muted/50"
                            }`}
                    >
                        <input {...getInputProps()} />
                        <UploadCloud className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm font-medium">Drag & drop 1 image here</p>
                        <p className="text-xs text-muted-foreground mt-1">or click to select file</p>
                    </div>

                    {files.length > 0 && files[0] && (
                        <div className="space-y-3">
                            <p className="text-sm font-medium">Ready to Save</p>
                            <div className="flex flex-wrap gap-2">
                                <div className="w-16 h-16 rounded overflow-hidden bg-muted">
                                    <img src={URL.createObjectURL(files[0])} className="w-full h-full object-cover" />
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <Button
                        onClick={uploadReferenceAndSave}
                        disabled={isSaving || files.length === 0}
                        className="w-full"
                    >
                        {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving Face...</> : <><Sparkles className="w-4 h-4 mr-2" /> Create Face Identity</>}
                    </Button>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <h3 className="text-lg font-medium">Your Saved Faces</h3>
                {loading ? (
                    <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
                ) : models.length === 0 ? (
                    <div className="text-center p-8 border border-dashed rounded-lg text-muted-foreground">
                        <p>No faces active. Upload a portrait above to begin.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {models.map(model => (
                            <Card key={model.id} className="overflow-hidden">
                                <CardContent className="p-6 flex gap-4 items-center">
                                    {model.safetensors_url && (
                                        <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
                                            <img src={model.safetensors_url} alt="Face" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-semibold text-lg">{model.model_name}</h4>
                                        <div className="mt-1 flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-green-500" />
                                            <span className="text-sm text-muted-foreground">Ready</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
