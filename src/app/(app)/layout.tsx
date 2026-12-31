import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { MessagesDock } from "@/components/layout/messages-dock";
import { Toaster } from "@/components/ui/toaster";
import { PageTransition } from "@/components/layout/page-transition";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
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
