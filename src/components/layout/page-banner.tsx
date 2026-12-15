import type { ReactNode } from "react";
import { Heading } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  title: string;
  description: string;
  eyebrow?: string;
  children?: ReactNode;
  className?: string;
}

const dotPatternStyle = {
  backgroundImage: "radial-gradient(var(--color-border-muted) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage:
    "radial-gradient(ellipse 80% 100% at 50% 0%, black 30%, transparent 90%)",
  WebkitMaskImage:
    "radial-gradient(ellipse 80% 100% at 50% 0%, black 30%, transparent 90%)",
};

const gridPatternStyle = {
  backgroundImage:
    "linear-gradient(var(--color-border-muted) 1px, transparent 1px), linear-gradient(90deg, var(--color-border-muted) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
  maskImage:
    "radial-gradient(ellipse 85% 90% at 50% 45%, black 35%, transparent 100%)",
  WebkitMaskImage:
    "radial-gradient(ellipse 85% 90% at 50% 45%, black 35%, transparent 100%)",
};

export function PageBanner({
  title,
  description,
  eyebrow,
  children,
  className,
}: PageBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border-muted",
        "bg-gradient-to-b from-panel via-panel to-bg-muted/60",
        "animate-page-enter",
        className
      )}
    >
      {/* Animated shared-palette gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-accent-emphasis/20 via-done-emphasis/14 to-ansi-cyan/18 animate-gradient-x"
      />

      {/* Ambient floating palette orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-20 h-80 w-80 rounded-full bg-accent/25 blur-3xl animate-float-1"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-36 left-1/4 h-96 w-96 rounded-full bg-done/20 blur-3xl animate-float-2"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-ansi-cyan/18 blur-3xl animate-float-3"
      />

      {/* Faint architectural grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-25"
        style={gridPatternStyle}
      />

      {/* Dot texture overlay for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={dotPatternStyle}
      />

      {/* Top hairline accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
      />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-14 md:py-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            {eyebrow && (
              <p className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                {eyebrow}
              </p>
            )}
            <Heading variant="h1" className="mb-5 text-balance">
              {title}
            </Heading>
            <p className="text-fg-muted text-sm sm:text-base leading-relaxed max-w-xl">
              {description}
            </p>
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </div>

      {/* Animated bottom accent hairline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent animate-gradient-x"
      />
    </section>
  );
}
