"use client";
import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Image, FolderOpen, CreditCard, Settings, HelpCircle, LogOut, Shield, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { Button } from "@/components/ui/button";

const navItems = [
    { icon: Image, label: "Dashboard", to: "/dashboard" },
    { icon: FolderOpen, label: "Projects", to: "/projects" },
    { icon: Image, label: "My Models", to: "/models" },
    { icon: Sparkles, label: "1-Click Clean Up", to: "/cleanup" },
    { icon: Image, label: "Gallery", to: "/dashboard/gallery" },
    { icon: CreditCard, label: "Billing", to: "/settings?tab=billing" },
    { icon: Settings, label: "Settings", to: "/settings" },
    { icon: HelpCircle, label: "Help", to: "/faq" },
    { icon: Shield, label: "Admin", to: "/admin" },
];

const DashboardShell = ({ children }: { children: ReactNode }) => {
    const { user, signOut } = useAuth();
    const { tier } = useSubscription();
    const router = useRouter();
    const pathname = usePathname() || "";

    const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
    const initials = displayName.charAt(0).toUpperCase();

    const handleSignOut = async () => {
        await signOut();
        router.push("/");
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border hidden lg:flex flex-col">
                <div className="p-6">
                    <Link href="/">
                        <img src="/modelpic-logo.jpg" alt="ModelPic Logo" className="h-8 w-auto object-contain" />
                    </Link>
                </div>
                <nav className="flex-1 px-4 space-y-1">
                    {navItems.map((item) => {
                        const active = pathname.startsWith(item.to.split("?")[0]) && item.to !== "/faq";
                        return (
                            <Link
                                key={item.label}
                                href={item.to}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-body text-sm transition-colors ${active
                                    ? "bg-accent/10 text-accent font-medium"
                                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                    }`}
                            >
                                <item.icon className="w-4 h-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                            <span className="font-display text-xs font-semibold text-accent">{initials}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-body text-sm text-foreground truncate">{displayName}</p>
                            <p className="font-body text-xs text-muted-foreground capitalize">{tier === "free" ? "Free Plan" : `${tier} Plan`}</p>
                        </div>
                        <LogOut className="w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground" onClick={handleSignOut} />
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <main className="lg:ml-64">
                <div className="p-6 lg:p-10">
                    {/* Mobile header */}
                    <div className="lg:hidden mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <Link href="/">
                                <img src="/modelpic-logo.jpg" alt="ModelPic Logo" className="h-7 w-auto object-contain" />
                            </Link>
                            <Button variant="outline" size="sm" onClick={handleSignOut}>
                                <LogOut className="w-4 h-4" />
                            </Button>
                        </div>
                        <nav className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
                            {navItems.map((item) => {
                                const active = pathname.startsWith(item.to.split("?")[0]) && item.to !== "/faq";
                                return (
                                    <Link key={`mobile-${item.label}`} href={item.to} className={`flex items-center gap-2 px-3 py-2 rounded-md font-body text-sm whitespace-nowrap transition-colors ${active ? "bg-accent/10 text-accent font-medium" : "bg-card text-muted-foreground hover:text-foreground"}`}>
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardShell;
