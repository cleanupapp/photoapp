"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RevenueOverview from "@/components/admin/RevenueOverview";
import UserManagement from "@/components/admin/UserManagement";
import { supabase } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const Admin = () => {
    const { user } = useAuth();
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [totalUsers, setTotalUsers] = useState(0);

    useEffect(() => {
        if (!user) return;

        const checkAdmin = async () => {
            const { data } = await supabase
                .from("user_roles")
                .select("role")
                .eq("user_id", user.id)
                .eq("role", "admin")
                .maybeSingle();

            setIsAdmin(!!data);
        };

        const countUsers = async () => {
            const { count } = await supabase
                .from("profiles")
                .select("id", { count: "exact", head: true });
            setTotalUsers(count ?? 0);
        };

        checkAdmin();
        countUsers();
    }, [user]);

    if (isAdmin === null) {
        return (
            <DashboardShell>
                <div className="flex items-center justify-center py-20">
                    <p className="font-body text-muted-foreground animate-pulse">Checking access…</p>
                </div>
            </DashboardShell>
        );
    }

    if (!isAdmin) {
        return (
            <DashboardShell>
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Shield className="w-12 h-12 text-muted-foreground mb-4" />
                    <h1 className="font-display text-xl font-semibold text-foreground mb-2">Access Denied</h1>
                    <p className="font-body text-sm text-muted-foreground">
                        You need admin privileges to view this page.
                    </p>
                </div>
            </DashboardShell>
        );
    }

    return (
        <DashboardShell>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="mb-8">
                    <h1 className="font-display text-2xl font-semibold text-foreground">Admin Dashboard</h1>
                    <p className="font-body text-sm text-muted-foreground mt-1">Platform overview & user management</p>
                </div>

                <Tabs defaultValue="overview" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="overview">Revenue Overview</TabsTrigger>
                        <TabsTrigger value="users">User Management</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview">
                        <RevenueOverview totalUsers={totalUsers} />
                    </TabsContent>

                    <TabsContent value="users">
                        <UserManagement />
                    </TabsContent>
                </Tabs>
            </motion.div>
        </DashboardShell>
    );
};

export default Admin;
