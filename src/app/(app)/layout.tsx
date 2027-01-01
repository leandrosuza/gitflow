import { Suspense } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { MessagesDock } from "@/components/layout/messages-dock";
import { Toaster } from "@/components/ui/toaster";
import { PageTransition } from "@/components/layout/page-transition";
import { NavigationTracker } from "@/components/ui/back-button";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Suspense fallback={null}>
        <NavigationTracker />
      </Suspense>
      <Suspense
        fallback={
          <aside className="hidden md:flex md:h-screen md:w-16 md:shrink-0 border-r border-border-muted bg-panel" />
        }
      >
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 p-6">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <MessagesDock />
      <Toaster />
    </div>
  );
}
