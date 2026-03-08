"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, FolderOpen, Image, ArrowRight, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/utils/supabase/client";
import { useToast } from "@/hooks/use-toast";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface Project {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    photo_count?: number;
}

const Projects = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState("");
    const [newDesc, setNewDesc] = useState("");
    const [dialogOpen, setDialogOpen] = useState(false);

    const fetchProjects = async () => {
        if (!user) return;
        const { data, error } = await supabase
            .from("projects")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (data) {
            // Fetch photo counts
            const withCounts = await Promise.all(
                data.map(async (p) => {
                    const { count } = await supabase
                        .from("photos")
                        .select("id", { count: "exact", head: true })
                        .eq("project_id", p.id);
                    return { ...p, photo_count: count ?? 0 };
                })
            );
            setProjects(withCounts);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchProjects();
    }, [user]);

    const handleCreate = async () => {
        if (!user || !newName.trim()) return;
        setCreating(true);
        const { data, error } = await supabase
            .from("projects")
            .insert({ user_id: user.id, name: newName.trim(), description: newDesc.trim() || null })
            .select()
            .single();

        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else if (data) {
            setDialogOpen(false);
            setNewName("");
            setNewDesc("");
            router.push(`/projects/${data.id}`);
        }
        setCreating(false);
    };

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from("projects").delete().eq("id", id);
        if (!error) {
            setProjects((prev) => prev.filter((p) => p.id !== id));
            toast({ title: "Project deleted" });
        }
    };

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="font-display text-2xl font-semibold text-foreground">Projects</h1>
                        <p className="font-body text-sm text-muted-foreground mt-1">Organize your photo enhancements</p>
                    </div>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="gold"><Plus className="w-4 h-4 mr-2" /> New Project</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle className="font-display">Create New Project</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 mt-4">
                                <div>
                                    <label className="font-body text-sm text-foreground mb-1.5 block">Project Name</label>
                                    <Input placeholder="e.g. Summer Campaign 2025" value={newName} onChange={(e) => setNewName(e.target.value)} />
                                </div>
                                <div>
                                    <label className="font-body text-sm text-foreground mb-1.5 block">Description (optional)</label>
                                    <Input placeholder="Brief description..." value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                                </div>
                                <Button variant="gold" className="w-full" onClick={handleCreate} disabled={creating || !newName.trim()}>
                                    {creating ? "Creating..." : "Create Project"}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-card rounded-lg p-6 animate-pulse h-36" />
                        ))}
                    </div>
                ) : projects.length === 0 ? (
                    <div className="text-center py-20 bg-card rounded-lg shadow-soft border border-border">
                        <FolderOpen className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-display text-lg font-semibold text-foreground mb-2">No projects yet</h3>
                        <p className="font-body text-sm text-muted-foreground mb-6">Create your first project to start uploading photos</p>
                        <Button variant="gold" onClick={() => setDialogOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" /> Create Project
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {projects.map((project) => (
                            <div key={project.id} className="bg-card rounded-lg p-6 shadow-soft hover:shadow-elevated transition-shadow group relative border border-border">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleDelete(project.id);
                                    }}
                                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive z-10"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                                <Link href={`/projects/${project.id}`} className="block h-full">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-md bg-accent/10 flex items-center justify-center">
                                            <FolderOpen className="w-5 h-5 text-accent" />
                                        </div>
                                        <div>
                                            <h3 className="font-display text-sm font-semibold text-foreground">{project.name}</h3>
                                            <p className="font-body text-xs text-muted-foreground">{project.photo_count} images</p>
                                        </div>
                                    </div>
                                    {project.description && (
                                        <p className="font-body text-xs text-muted-foreground line-clamp-2">{project.description}</p>
                                    )}
                                    <div className="flex items-center justify-between mt-4">
                                        <span className="font-body text-xs text-muted-foreground">
                                            {new Date(project.created_at).toLocaleDateString()}
                                        </span>
                                        <ArrowRight className="w-4 h-4 text-accent" />
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </motion.div>
        </DashboardShell>
    );
};

export default Projects;
