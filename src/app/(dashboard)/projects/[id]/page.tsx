"use client";
import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Upload, ArrowLeft, Image as ImageIcon, Check, Clock, Sparkles, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/utils/supabase/client";
import { useToast } from "@/hooks/use-toast";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface Photo {
    id: string;
    file_name: string;
    original_url: string;
    status: string;
    created_at: string;
}

interface Project {
    id: string;
    name: string;
    description: string | null;
}

const statusConfig: Record<string, { icon: React.ElementType; label: string; color: string }> = {
    uploaded: { icon: Clock, label: "Uploaded", color: "text-muted-foreground" },
    processing: { icon: Sparkles, label: "Processing", color: "text-amber-500" },
    enhanced: { icon: Check, label: "Enhanced", color: "text-emerald-500" },
    failed: { icon: AlertCircle, label: "Failed", color: "text-destructive" },
};

const ProjectDetail = () => {
    const params = useParams();
    const id = params?.id as string | undefined;
    const { user } = useAuth();
    const { toast } = useToast();
    const [project, setProject] = useState<Project | null>(null);
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);

    useEffect(() => {
        if (!user || !id) return;
        const fetch = async () => {
            const [projRes, photosRes] = await Promise.all([
                supabase.from("projects").select("*").eq("id", id).eq("user_id", user.id).single(),
                supabase.from("photos").select("*").eq("project_id", id).eq("user_id", user.id).order("created_at", { ascending: false }),
            ]);
            if (projRes.data) setProject(projRes.data);
            if (photosRes.data) setPhotos(photosRes.data);
            setLoading(false);
        };
        fetch();
    }, [user, id]);

    const uploadFiles = async (files: FileList | File[]) => {
        if (!user || !id) return;
        setUploading(true);
        const fileArray = Array.from(files);
        const imageFiles = fileArray.filter((f) => f.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            toast({ title: "No images", description: "Please select image files.", variant: "destructive" });
            setUploading(false);
            return;
        }

        for (const file of imageFiles) {
            const filePath = `${user.id}/${id}/${Date.now()}-${file.name}`;
            const { error: uploadError } = await supabase.storage.from("photos").upload(filePath, file);

            if (uploadError) {
                toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
                continue;
            }

            const { data: urlData } = supabase.storage.from("photos").getPublicUrl(filePath);

            const { data: photoData, error: insertError } = await supabase
                .from("photos")
                .insert({
                    project_id: id,
                    user_id: user.id,
                    original_url: urlData.publicUrl,
                    file_name: file.name,
                    file_size: file.size,
                    mime_type: file.type,
                    status: "uploaded",
                })
                .select()
                .single();

            if (photoData) {
                setPhotos((prev) => [photoData, ...prev]);
            }
        }

        toast({ title: "Upload complete", description: `${imageFiles.length} image(s) uploaded.` });
        setUploading(false);
    };

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files.length > 0) {
                uploadFiles(e.dataTransfer.files);
            }
        },
        [user, id]
    );

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            uploadFiles(e.target.files);
        }
    };

    if (loading) {
        return (
            <DashboardShell>
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-card rounded w-48" />
                    <div className="h-64 bg-card rounded" />
                </div>
            </DashboardShell>
        );
    }

    if (!project) {
        return (
            <DashboardShell>
                <div className="text-center py-20">
                    <p className="font-body text-muted-foreground">Project not found.</p>
                    <Link href="/projects" className="font-body text-accent underline mt-2 inline-block">Back to projects</Link>
                </div>
            </DashboardShell>
        );
    }

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/projects" className="text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="font-display text-2xl font-semibold text-foreground">{project.name}</h1>
                        {project.description && (
                            <p className="font-body text-sm text-muted-foreground mt-1">{project.description}</p>
                        )}
                    </div>
                </div>

                {/* Drop zone */}
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all mb-8 ${dragOver
                            ? "border-accent bg-accent/5 scale-[1.01]"
                            : "border-border bg-card hover:border-accent/40"
                        }`}
                >
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileInput}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={uploading}
                    />
                    <Upload className={`w-10 h-10 mx-auto mb-3 ${dragOver ? "text-accent" : "text-muted-foreground"}`} />
                    <p className="font-display text-sm font-semibold text-foreground mb-1">
                        {uploading ? "Uploading..." : "Drag & drop photos here"}
                    </p>
                    <p className="font-body text-xs text-muted-foreground">
                        or click to browse · JPG, PNG, WebP · Multiple files supported
                    </p>
                </div>

                {/* Photo gallery */}
                {photos.length === 0 ? (
                    <div className="text-center py-16">
                        <ImageIcon className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                        <p className="font-body text-sm text-muted-foreground">No photos yet. Upload images to get started.</p>
                    </div>
                ) : (
                    <div>
                        <h2 className="font-display text-lg font-semibold text-foreground mb-4">
                            Gallery ({photos.length})
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {photos.map((photo) => {
                                const status = statusConfig[photo.status] || statusConfig.uploaded;
                                const StatusIcon = status.icon;
                                return (
                                    <Link
                                        key={photo.id}
                                        href={`/projects/${id}/photos/${photo.id}`}
                                        className="group relative bg-card rounded-lg overflow-hidden shadow-soft hover:shadow-elevated transition-shadow block"
                                    >
                                        <div className="aspect-square bg-muted">
                                            <img
                                                src={photo.original_url}
                                                alt={photo.file_name}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
                                        </div>
                                        <div className="p-3">
                                            <p className="font-body text-xs text-foreground truncate">{photo.file_name}</p>
                                            <div className={`flex items-center gap-1 mt-1 ${status.color}`}>
                                                <StatusIcon className="w-3 h-3" />
                                                <span className="font-body text-xs">{status.label}</span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </motion.div>
        </DashboardShell>
    );
};

export default ProjectDetail;
