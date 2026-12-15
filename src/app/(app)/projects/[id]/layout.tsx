import { PageTransition } from "@/components/layout/page-transition";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const instant = false;

export default async function ProjectDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen">
      <PageTransition>{children}</PageTransition>
    </div>
  );
}
