import { Heading } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  title: string;
  description: string;
  className?: string;
}

export function PageBanner({ title, description, className }: PageBannerProps) {
  return (
    <section className={cn("relative overflow-hidden border-b border-border/50 bg-panel", className)}>
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 md:py-16">
        <Heading variant="h1" className="mb-4">
          {title}
        </Heading>
        <p className="text-fg-muted text-sm uppercase tracking-wider max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
