"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Upload, Plus, CreditCard, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { toast } from "@/hooks/use-toast";

const Dashboard = () => {
    const { user } = useAuth();
    const { tier, subscribed, subscriptionEnd } = useSubscription();
    const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
    const [credits, setCredits] = useState<number>(3);
    const [projectCount, setProjectCount] = useState(0);
    const [photoCount, setPhotoCount] = useState(0);
    const [portalLoading, setPortalLoading] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            const [profileRes, creditsRes, projectsRes, photosRes] = await Promise.all([
                supabase.from("profiles").select("full_name").eq("id", user.id).single(),
                supabase.from("credits").select("balance").eq("user_id", user.id).single(),
                supabase.from("projects").select("id", { count: "exact", head: true }).eq("user_id", user.id),
                supabase.from("photos").select("id", { count: "exact", head: true }).eq("user_id", user.id),
            ]);
            if (profileRes.data) setProfile(profileRes.data);
            if (creditsRes.data) setCredits(creditsRes.data.balance);
            if (projectsRes.count !== null) setProjectCount(projectsRes.count);
            if (photosRes.count !== null) setPhotoCount(photosRes.count);
        };
        fetchData();
    }, [user]);

    const displayName = profile?.full_name || user?.email?.split("@")[0] || "User";

    const stats = [
        { label: "Images Enhanced", value: String(photoCount) },
        { label: "Projects", value: String(projectCount) },
        { label: "Credits Remaining", value: String(credits) },
    ];

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="font-display text-2xl font-semibold text-foreground">Welcome, {displayName}</h1>
                        <p className="font-body text-sm text-muted-foreground mt-1">Your ModelPic studio</p>
                    </div>
                    <Button variant="gold" className="hidden lg:flex" asChild>
                        <Link href="/projects"><Plus className="w-4 h-4 mr-2" /> New Project</Link>
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                    {stats.map((stat) => (
                        <div key={stat.label} className="bg-card rounded-lg p-6 shadow-soft">
                            <p className="font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">{stat.label}</p>
                            <p className="font-display text-3xl font-bold text-foreground">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* Upgrade / Manage banner */}
                {subscribed ? (
                    <div className="bg-accent/10 border border-accent/20 rounded-lg p-8 mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="font-display text-lg font-semibold text-foreground mb-1">
                                {tier === "agency" ? "Agency" : "Pro"} Plan Active
                            </h3>
                            <p className="font-body text-sm text-muted-foreground">
                                {subscriptionEnd ? `Renews ${new Date(subscriptionEnd).toLocaleDateString()}` : "Active subscription"}
                            </p>
                        </div>
                        <Button
                            variant="gold-outline"
                            disabled={portalLoading}
                            onClick={async () => {
                                setPortalLoading(true);
                                try {
                                    const { data, error } = await supabase.functions.invoke("customer-portal");
                                    if (error) throw error;
                                    if (data?.url) window.open(data.url, "_blank");
                                } catch (err: any) {
                                    toast({ title: "Error", description: err.message, variant: "destructive" });
                                } finally {
                                    setPortalLoading(false);
                                }
                            }}
                        >
                            {portalLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                            Manage Subscription
                        </Button>
                    </div>
                ) : (
                    <div className="bg-primary text-primary-foreground rounded-lg p-8 mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="font-display text-lg font-semibold mb-1">Upgrade to Pro</h3>
                            <p className="font-body text-sm text-primary-foreground/70">
                                Unlock unlimited enhancements, all presets, and HD exports.
                            </p>
                        </div>
                        <Button variant="gold" asChild>
                            <Link href="/pricing">Upgrade Now</Link>
                        </Button>
                    </div>
                )}

                {/* Empty state */}
                {projectCount === 0 && (
                    <div className="text-center py-16 bg-card rounded-lg shadow-soft">
                        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-display text-lg font-semibold text-foreground mb-2">No projects yet</h3>
                        <p className="font-body text-sm text-muted-foreground mb-6">Create your first project to start enhancing</p>
                        <Button variant="gold" asChild>
                            <Link href="/projects"><Upload className="w-4 h-4 mr-2" /> Create Project</Link>
                        </Button>
                    </div>
                )}
            </motion.div>
        </DashboardShell>
    );
};

export default Dashboard;
