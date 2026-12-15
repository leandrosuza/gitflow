import { Heading } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  title: string;
  description: string;
  className?: string;
}

const gridPatternStyle = {
  backgroundImage:
    "linear-gradient(var(--color-border-muted) 1px, transparent 1px), linear-gradient(90deg, var(--color-border-muted) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
  maskImage:
    "radial-gradient(ellipse 85% 90% at 50% 45%, black 35%, transparent 100%)",
};

export function PageBanner({ title, description, className }: PageBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border-muted bg-panel",
        className
      )}
    >
      {/* Animated shared-palette gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-accent-emphasis/18 via-done-emphasis/14 to-ansi-cyan/16 animate-gradient-x"
      />

      {/* Ambient floating palette orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-accent/20 blur-3xl animate-float-1"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-done/18 blur-3xl animate-float-2"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full bg-ansi-cyan/15 blur-3xl animate-float-3"
      />

      {/* Subtle architectural grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-35"
        style={gridPatternStyle}
      />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 md:py-16">
        <Heading variant="h1" className="mb-4 text-balance">
          {title}
        </Heading>
        <p className="text-fg-muted text-sm sm:text-base max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>

      {/* Animated bottom accent hairline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-accent/40 via-done/60 to-ansi-cyan/40 animate-gradient-x"
      />
    </section>
  );
}
