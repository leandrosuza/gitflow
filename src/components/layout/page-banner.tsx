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
  backgroundImage:
    "radial-gradient(var(--color-border-muted) 1px, transparent 1px)",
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

const ambientGlowStyle = {
  background:
    "radial-gradient(ellipse 45% 80% at 15% 15%, rgba(68, 147, 248, 0.16), transparent 70%), radial-gradient(ellipse 45% 75% at 55% 85%, rgba(171, 125, 248, 0.12), transparent 70%), radial-gradient(ellipse 40% 70% at 90% 20%, rgba(57, 197, 207, 0.12), transparent 70%)",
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
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={ambientGlowStyle}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-25"
        style={gridPatternStyle}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={dotPatternStyle}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-14 md:py-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            {eyebrow && (
              <p className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                <span
                  aria-hidden
                  className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
                />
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

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent"
      />
    </section>
  );
}
