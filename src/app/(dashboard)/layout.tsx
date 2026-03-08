"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if explicitly null (meaning logged out), not undefined (still mounting)
    if (!loading && user === null) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse font-display text-lg text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  if (!user) {
    // Return a loading state instead of null while context catches up during heavy API network requests
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse font-display text-lg text-muted-foreground">Verifying session...</div>
      </div>
    );
  }

  return <>{children}</>;
}
