import { PageTransition } from "@/components/layout/page-transition";

export default function ProjectDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <PageTransition>{children}</PageTransition>
    </div>
  );
}
