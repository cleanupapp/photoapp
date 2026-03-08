"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/utils/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

const ResetPassword = () => {
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [isRecovery, setIsRecovery] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        // In Next.js App Router, window is only available on client
        if (typeof window !== "undefined") {
            const hash = window.location.hash;
            if (hash.includes("type=recovery")) {
                setIsRecovery(true);
            }
        }
    }, []);

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Password updated", description: "You can now sign in with your new password." });
            router.push("/auth");
        }
        setLoading(false);
    };

    if (!isRecovery) {
        return (
            <div className="min-h-screen bg-gradient-cream">
                <Navbar />
                <div className="flex items-center justify-center min-h-screen pt-16 px-6">
                    <p className="font-body text-muted-foreground">Invalid or expired reset link.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-cream">
            <Navbar />
            <div className="flex items-center justify-center min-h-screen pt-16 px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-background rounded-lg shadow-elevated p-8"
                >
                    <h1 className="font-display text-2xl font-semibold text-foreground mb-2 text-center">Set New Password</h1>
                    <form onSubmit={handleReset} className="space-y-4 mt-6">
                        <div>
                            <label className="font-body text-sm text-foreground mb-1.5 block">New Password</label>
                            <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                        </div>
                        <Button variant="gold" className="w-full" size="lg" disabled={loading}>
                            {loading ? "Updating..." : "Update Password"}
                        </Button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default ResetPassword;
