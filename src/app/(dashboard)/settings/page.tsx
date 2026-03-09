"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, CreditCard, Shield, Loader2, Save, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { supabase } from "@/utils/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { z } from "zod";

const profileSchema = z.object({
    full_name: z.string().trim().max(100, "Name must be less than 100 characters"),
    user_type: z.string().optional(),
    main_use_case: z.string().optional(),
    editing_style: z.string().optional(),
});

const userTypes = [
    { value: "model", label: "Model" },
    { value: "agency", label: "Agency" },
    { value: "photographer", label: "Photographer" },
    { value: "creator", label: "Creator / Influencer" },
];

const useCases = [
    { value: "portfolio", label: "Portfolio" },
    { value: "brand_adverts", label: "Brand Adverts" },
    { value: "social_media", label: "Social Media" },
    { value: "ecommerce", label: "Ecommerce" },
    { value: "comp_cards", label: "Comp Cards" },
];

const editingStyles = [
    { value: "natural", label: "Natural" },
    { value: "editorial", label: "Editorial" },
    { value: "luxury_beauty", label: "Luxury Beauty" },
    { value: "commercial", label: "Commercial Clean" },
    { value: "high_fashion", label: "High Fashion" },
];

const Settings = () => {
    const { user, signOut } = useAuth();
    const { tier, subscribed, subscriptionEnd } = useSubscription();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [portalLoading, setPortalLoading] = useState(false);
    const [fullName, setFullName] = useState("");
    const [userType, setUserType] = useState("");
    const [mainUseCase, setMainUseCase] = useState("");
    const [editingStyle, setEditingStyle] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchProfile = async () => {
            const { data } = await supabase
                .from("profiles")
                .select("full_name, user_type, main_use_case, editing_style")
                .eq("id", user.id)
                .single();

            if (data) {
                setFullName(data.full_name || "");
                setUserType(data.user_type || "");
                setMainUseCase(data.main_use_case || "");
                setEditingStyle(data.editing_style || "");
            }
            setLoading(false);
        };
        fetchProfile();
    }, [user]);

    const handleSaveProfile = async () => {
        if (!user) return;

        const result = profileSchema.safeParse({
            full_name: fullName,
            user_type: userType,
            main_use_case: mainUseCase,
            editing_style: editingStyle,
        });

        if (!result.success) {
            toast({ title: "Validation error", description: (result.error as any).errors[0].message, variant: "destructive" });
            return;
        }

        setSaving(true);
        const { error } = await supabase
            .from("profiles")
            .update({
                full_name: fullName.trim() || null,
                user_type: userType || null,
                main_use_case: mainUseCase || null,
                editing_style: editingStyle || null,
                updated_at: new Date().toISOString(),
            })
            .eq("id", user.id);

        if (error) {
            toast({ title: "Error saving", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Profile updated" });
        }
        setSaving(false);
    };

    const handleResetPassword = async () => {
        if (!user?.email) return;
        setPasswordLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Check your email", description: "Password reset link sent." });
        }
        setPasswordLoading(false);
    };

    const handleManageSubscription = async () => {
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
    };

    const handleSignOut = async () => {
        await signOut();
        router.push("/");
    };

    const SelectGroup = ({
        label,
        value,
        onChange,
        options,
    }: {
        label: string;
        value: string;
        onChange: (v: string) => void;
        options: { value: string; label: string }[];
    }) => (
        <div>
            <Label className="font-body text-sm">{label}</Label>
            <div className="flex flex-wrap gap-2 mt-2">
                {options.map((opt) => (
                    <button
                        key={opt.value}
                        onClick={() => onChange(opt.value === value ? "" : opt.value)}
                        className={`font-body text-xs px-3 py-1.5 rounded-full border transition-colors ${value === opt.value
                            ? "border-accent bg-accent/10 text-accent font-medium"
                            : "border-border bg-card text-muted-foreground hover:border-accent/40"
                            }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );

    if (loading) {
        return (
            <DashboardShell>
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
            </DashboardShell>
        );
    }

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="mb-8">
                    <h1 className="font-display text-2xl font-semibold text-foreground">Settings</h1>
                    <p className="font-body text-sm text-muted-foreground mt-1">Manage your profile and account</p>
                </div>

                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="profile"><User className="w-4 h-4 mr-1.5" /> Profile</TabsTrigger>
                        <TabsTrigger value="billing"><CreditCard className="w-4 h-4 mr-1.5" /> Billing</TabsTrigger>
                        <TabsTrigger value="account"><Shield className="w-4 h-4 mr-1.5" /> Account</TabsTrigger>
                    </TabsList>

                    {/* Profile Tab */}
                    <TabsContent value="profile">
                        <div className="bg-card rounded-lg shadow-soft p-6 space-y-6 max-w-2xl">
                            <div>
                                <Label htmlFor="fullName" className="font-body text-sm">Full Name</Label>
                                <Input
                                    id="fullName"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Your name"
                                    className="mt-1.5 max-w-sm"
                                    maxLength={100}
                                />
                            </div>

                            <div>
                                <Label className="font-body text-sm">Email</Label>
                                <p className="font-body text-sm text-muted-foreground mt-1">{user?.email}</p>
                            </div>

                            <Separator />

                            <SelectGroup label="I am a…" value={userType} onChange={setUserType} options={userTypes} />
                            <SelectGroup label="Main use case" value={mainUseCase} onChange={setMainUseCase} options={useCases} />
                            <SelectGroup label="Preferred editing style" value={editingStyle} onChange={setEditingStyle} options={editingStyles} />

                            <Button variant="gold" onClick={handleSaveProfile} disabled={saving}>
                                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                Save Changes
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Billing Tab */}
                    <TabsContent value="billing">
                        <div className="bg-card rounded-lg shadow-soft p-6 max-w-2xl space-y-6">
                            <div>
                                <h3 className="font-display text-lg font-semibold text-foreground mb-1">Current Plan</h3>
                                <div className="flex items-center gap-3">
                                    <span className="font-display text-2xl font-bold text-foreground capitalize">{tier}</span>
                                    {subscribed && subscriptionEnd && (
                                        <span className="font-body text-xs text-muted-foreground">
                                            Renews {new Date(subscriptionEnd).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {subscribed ? (
                                <Button variant="gold-outline" onClick={handleManageSubscription} disabled={portalLoading}>
                                    {portalLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                                    Manage Subscription
                                </Button>
                            ) : (
                                <div>
                                    <p className="font-body text-sm text-muted-foreground mb-3">
                                        Upgrade to unlock unlimited enhancements and premium features.
                                    </p>
                                    <Button variant="gold" onClick={() => router.push("/pricing")}>
                                        View Plans
                                    </Button>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    {/* Account Tab */}
                    <TabsContent value="account">
                        <div className="bg-card rounded-lg shadow-soft p-6 max-w-2xl space-y-6">
                            <div>
                                <h3 className="font-display text-sm font-semibold text-foreground mb-2">Change Password</h3>
                                <p className="font-body text-xs text-muted-foreground mb-3">
                                    We'll send a password reset link to {user?.email}
                                </p>
                                <Button variant="luxury" onClick={handleResetPassword} disabled={passwordLoading}>
                                    {passwordLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                    Send Reset Link
                                </Button>
                            </div>

                            <Separator />

                            <div>
                                <h3 className="font-display text-sm font-semibold text-foreground mb-2">Sign Out</h3>
                                <p className="font-body text-xs text-muted-foreground mb-3">
                                    Sign out of your ModelPic account on this device.
                                </p>
                                <Button variant="outline" onClick={handleSignOut}>
                                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                                </Button>
                            </div>

                            <Separator />

                            <div>
                                <h3 className="font-display text-sm font-semibold text-destructive mb-2">Danger Zone</h3>
                                <p className="font-body text-xs text-muted-foreground mb-3">
                                    Deleting your account is permanent and cannot be undone.
                                </p>
                                <Button variant="destructive" disabled>
                                    Delete Account
                                </Button>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </DashboardShell>
    );
};

export default Settings;
