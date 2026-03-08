"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MoreHorizontal, Ban, CheckCircle } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserRow {
    id: string;
    full_name: string | null;
    email: string;
    created_at: string;
    credits: number;
    project_count: number;
    photo_count: number;
    role: string;
}

const UserManagement = () => {
    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);

            // Fetch profiles
            const { data: profiles } = await supabase
                .from("profiles")
                .select("id, full_name, created_at");

            if (!profiles) {
                setLoading(false);
                return;
            }

            // Fetch credits for all users
            const { data: allCredits } = await supabase
                .from("credits")
                .select("user_id, balance");

            // Fetch project counts
            const { data: projects } = await supabase
                .from("projects")
                .select("user_id");

            // Fetch photo counts
            const { data: photos } = await supabase
                .from("photos")
                .select("user_id");

            // Fetch roles
            const { data: roles } = await supabase
                .from("user_roles")
                .select("user_id, role");

            const rows: UserRow[] = profiles.map((p) => {
                const credit = allCredits?.find((c) => c.user_id === p.id);
                const projCount = projects?.filter((pr) => pr.user_id === p.id).length ?? 0;
                const phCount = photos?.filter((ph) => ph.user_id === p.id).length ?? 0;
                const userRole = roles?.find((r) => r.user_id === p.id);

                return {
                    id: p.id,
                    full_name: p.full_name,
                    email: "",
                    created_at: p.created_at,
                    credits: credit?.balance ?? 0,
                    project_count: projCount,
                    photo_count: phCount,
                    role: userRole?.role ?? "user",
                };
            });

            setUsers(rows);
            setLoading(false);
        };

        fetchUsers();
    }, []);

    const filtered = users.filter(
        (u) =>
            (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
            u.id.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="bg-card rounded-lg shadow-soft">
            <div className="p-6 border-b border-border flex items-center justify-between gap-4 flex-wrap">
                <h2 className="font-display text-lg font-semibold text-foreground">Users</h2>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search users…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-border text-left">
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Name</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Role</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Credits</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Projects</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Photos</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground">Joined</th>
                            <th className="px-6 py-3 font-body font-medium text-muted-foreground sr-only">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                                    Loading users…
                                </td>
                            </tr>
                        ) : filtered.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                                    No users found
                                </td>
                            </tr>
                        ) : (
                            filtered.map((u) => (
                                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-body font-medium text-foreground">{u.full_name || "—"}</p>
                                        <p className="font-body text-xs text-muted-foreground truncate max-w-[200px]">{u.id}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant={u.role === "admin" ? "default" : "secondary"} className="capitalize">
                                            {u.role}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 font-body text-foreground">{u.credits}</td>
                                    <td className="px-6 py-4 font-body text-foreground">{u.project_count}</td>
                                    <td className="px-6 py-4 font-body text-foreground">{u.photo_count}</td>
                                    <td className="px-6 py-4 font-body text-muted-foreground">
                                        {new Date(u.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>
                                                    <CheckCircle className="w-4 h-4 mr-2" /> Make Admin
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive">
                                                    <Ban className="w-4 h-4 mr-2" /> Suspend
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
