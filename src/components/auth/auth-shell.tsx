import { Starfield } from "@/components/auth/starfield";
import { Heading, Text } from "@/components/ui/text";
import { Logo } from "@/components/ui/logo";

const FEATURES = [
  { icon: "📦", label: "Repositories" },
  { icon: "🔄", label: "Issues & Pull Requests" },
  { icon: "📋", label: "Projects" },
  { icon: "🔌", label: "GitHub API Integration" },
];

const brandPanelClass =
  "relative hidden flex-col justify-between overflow-hidden border-r border-border bg-gradient-to-br from-panel via-panel to-panel/95 p-12 lg:flex transition-all duration-500 ease-in-out";

const formPanelClass =
  "relative flex items-center justify-center overflow-hidden bg-bg px-6 py-12 transition-all duration-500 ease-in-out";

const gridPatternStyle = {
  backgroundImage:
    "linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
};

const featureItemClass =
  "flex items-center gap-4 text-sm uppercase tracking-wider text-fg-muted transition-all duration-300 hover:text-fg hover:translate-x-1 cursor-default";

const iconClass =
  "text-2xl opacity-70 hover:opacity-100 transition-opacity";

const logoClass =
  "transition-all duration-300 hover:scale-105 cursor-default";

const versionBadgeClass =
  "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/50 bg-panel/50 text-xs uppercase tracking-wider text-fg-muted backdrop-blur-sm";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[55%_45%]">
      {/* Brand panel */}
      <section className={brandPanelClass}>
        <Starfield />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-700"
          style={gridPatternStyle}
        />
        <div className="relative z-10">
          <Logo className={`text-3xl ${logoClass}`} iconClassName="h-8 w-8" />
        </div>
        <div className="relative z-10">
          <Heading variant="h1" className="leading-tight">
            Your GitHub,
            <br />
            reimagined.
          </Heading>
          <Text variant="muted" className="mt-6 max-w-lg leading-relaxed">
            Repositories, issues, pull requests and projects — unified in one
            calm workspace. Built for developers who value focus and clarity.
          </Text>
          <ul className="mt-12 flex flex-col gap-4">
            {FEATURES.map((feature) => (
              <li key={feature.label} className={featureItemClass}>
                <span className={iconClass}>{feature.icon}</span>
                {feature.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10">
          <div className={versionBadgeClass}>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-emphasis animate-pulse" />
            GitFlow Mockup — v0.1
          </div>
        </div>
      </section>

      {/* Form panel */}
      <section className={formPanelClass}>
        <Starfield className="opacity-30 lg:hidden" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo className={`text-2xl ${logoClass}`} iconClassName="h-7 w-7" />
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
