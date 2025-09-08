import { AppSidebar } from "@/components/inbox/app-sidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import React, {Suspense} from "react";

export default function InboxLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <SidebarProvider
            className="bg-sidebar"
            style={
                {
                    "--sidebar-width": "350px",
                } as React.CSSProperties
            }
        >
            <AppSidebar />
            <SidebarInset className="lg:m-2 p-2 lg:rounded-2xl bg">
                <header className="sticky top-0 flex shrink-0 items-center gap-2 bg-background p-4">
                    <SidebarTrigger className="-ml-1 " />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbPage>Inbox</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <Suspense fallback={<div>Loading inbox...</div>}>
                    <main className="flex-1 flex">
                        {children}
                    </main>
                </Suspense>
            </SidebarInset>
        </SidebarProvider>
    );
}
