// app/admin/layout.tsx
"use client";

import { useAuth } from "@/lib/contexts/auth-context";
import { AdminProvider } from "@/lib/contexts/admin-context";
import { redirect } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { LoaderCircle } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading, isAdmin } = useAuth();

    // Show loading state
    if (isLoading) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center">
                <LoaderCircle className="animate-spin" size={64} />
            </div>);
    }

    // Redirect non-admins
    if (!isAuthenticated || !isAdmin) {
        redirect("/auth/login");
    }

    return (
        <AdminProvider>
            <SidebarProvider className="bg-sidebar"
                style={
                    {
                        "--sidebar-width": "350px",
                    } as React.CSSProperties
                }>
                <AppSidebar />
                <SidebarInset className="lg:m-2 p-2 lg:rounded-2xl" >

                    {/* Main content */}
                    <main className="m-4 rounded-xl flex flex-1 flex-col gap-4 p-4">
                        <SidebarTrigger className="-ml-1 " />
                        {children}
                    </main>

                </SidebarInset>

                <Toaster />
            </SidebarProvider>
        </AdminProvider>
    );
}