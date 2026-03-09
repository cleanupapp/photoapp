"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Sparkles, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/utils/supabase/client";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useToast } from "@/hooks/use-toast";

interface Photo {
    id: string;
    file_name: string;
    original_url: string;
    created_at: string;
}

const GalleryPage = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchGallery = async () => {
            try {
                // First, find the "1-Click Cleanups" project for this user
                const { data: project } = await supabase
                    .from("projects")
                    .select("id")
                    .eq("user_id", user.id)
                    .eq("name", "1-Click Cleanups")
                    .single();

                if (project) {
                    // Fetch all photos in this specific project
                    const { data: photosData, error } = await supabase
                        .from("photos")
                        .select("*")
                        .eq("project_id", project.id)
                        .order("created_at", { ascending: false });

                    if (error) throw error;
                    if (photosData) setPhotos(photosData);
                }
            } catch (error: any) {
                console.error("Error fetching gallery:", error);
                toast({ title: "Failed to load gallery", description: error.message, variant: "destructive" });
            } finally {
                setLoading(false);
            }
        };

        fetchGallery();
    }, [user, toast]);

    const handleDownload = async (url: string, filename: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = blobUrl;
            a.download = filename || "modelpic-generation.jpg";
            a.click();
            URL.revokeObjectURL(blobUrl);
            toast({ title: "Download complete!" });
        } catch (error) {
            console.error("Download failed:", error);
            toast({ title: "Download failed", description: "Failed to save the image.", variant: "destructive" });
        }
    };

    const extractTheme = (filename: string) => {
        // e.g., cleanup-parisian-1710928.jpg -> parisian
        if (!filename) return "Unknown";
        const parts = filename.split('-');
        if (parts.length >= 3 && parts[0] === 'cleanup') {
            return parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
        }
        return "Custom";
    };

    if (loading) {
        return (
            <DashboardShell>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-card rounded w-48 mb-6" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="aspect-[4/5] bg-card rounded-xl" />
                        ))}
                    </div>
                </div>
            </DashboardShell>
        );
    }

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="mb-8">
                    <h1 className="font-display text-3xl font-semibold text-foreground flex items-center gap-3">
                        <Sparkles className="w-8 h-8 text-primary" />
                        Generated Gallery
                    </h1>
                    <p className="font-body text-muted-foreground mt-2">
                        All of your incredible ModelPic creations, saved securely to your account.
                    </p>
                </div>

                {photos.length === 0 ? (
                    <div className="text-center py-24 bg-card/50 rounded-2xl border border-border/50">
                        <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-display text-xl text-foreground font-semibold mb-2">No generations yet</h3>
                        <p className="font-body text-sm text-muted-foreground max-w-sm mx-auto mb-6">
                            Head over to the 1-Click Clean Up tool to generate your first professional model photo.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {photos.map((photo, i) => {
                            const theme = extractTheme(photo.file_name);
                            return (
                                <motion.div
                                    key={photo.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05, duration: 0.4 }}
                                    className="group relative bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-nova transition-all border border-border/50 hover:border-primary/50 aspect-[4/5]"
                                >
                                    <img
                                        src={photo.original_url}
                                        alt={photo.file_name}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-mono text-xs text-primary font-semibold uppercase tracking-wider mb-1">
                                                    {theme} Theme
                                                </p>
                                                <p className="font-body text-xs text-muted-foreground">
                                                    {new Date(photo.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDownload(photo.original_url, photo.file_name)}
                                                className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform"
                                                title="Download Image"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Small visible badge when not hovering */}
                                    <div className="absolute top-3 left-3 bg-background/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono font-medium text-foreground uppercase tracking-widest border border-border/50 group-hover:opacity-0 transition-opacity">
                                        {theme}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </DashboardShell>
    );
};

export default GalleryPage;
