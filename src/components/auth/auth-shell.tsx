import Link from "next/link";
import { Starfield } from "@/components/auth/starfield";
import { AuthModeTabs } from "@/components/auth/auth-mode-tabs";
import { Logo } from "@/components/ui/logo";
import { Octicon, type OcticonName } from "@/components/ui/octicon";

interface WorkspaceRow {
  icon: OcticonName;
  iconClass: string;
  title: string;
  subtitle: string;
  metric: string;
}

const WORKSPACE_ROWS: WorkspaceRow[] = [
  {
    icon: "gitPullRequest",
    iconClass: "text-success-fg",
    title: "feat/auth-workspace",
    subtitle: "Ready for review · 2 approvals",
    metric: "+184 −62",
  },
  {
    icon: "repo",
    iconClass: "text-accent",
    title: "gitflow/core-app",
    subtitle: "Main branch · Protected",
    metric: "14 checks",
  },
  {
    icon: "issueOpened",
    iconClass: "text-done",
    title: "Sprint 14 triage",
    subtitle: "Assigned to engineering",
    metric: "8 open · 24 closed",
  },
];

const gridPatternStyle = {
  backgroundImage:
    "linear-gradient(var(--color-border-muted) 1px, transparent 1px), linear-gradient(90deg, var(--color-border-muted) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
  maskImage: "radial-gradient(ellipse at 35% 45%, black 30%, transparent 80%)",
};

const ambientGlowStyle = {
  background:
    "radial-gradient(ellipse 70% 50% at 25% 25%, rgba(31, 111, 235, 0.14), transparent 70%)",
};

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh bg-bg lg:grid-cols-[1.15fr_0.85fr]">
      {/* Brand & workspace preview panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border-muted bg-canvas-inset px-12 py-10 xl:px-16 lg:flex">
        <Starfield className="opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={ambientGlowStyle}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30"
          style={gridPatternStyle}
        />

        {/* Top navigation */}
        <div className="relative z-10 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity duration-150 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          >
            <Logo className="text-xl" iconClassName="h-6 w-6" />
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-fg-muted transition-colors duration-150 hover:text-fg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Back to overview
          </Link>
        </div>

        {/* Center editorial message + workspace snapshot */}
        <div className="relative z-10 my-auto py-10 max-w-xl">
          <p className="text-xs font-semibold tracking-wide text-accent">
            Developer Workspace
          </p>
          <h1 className="mt-3 text-3xl xl:text-4xl font-bold tracking-tight text-fg leading-[1.15] text-balance">
            Your GitHub workflow, unified in one calm space.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg-muted">
            Review pull requests, triage issues, and track repository momentum
            without noisy context switching.
          </p>

          <div className="mt-10 overflow-hidden rounded-xl border border-border-muted bg-panel/85 backdrop-blur-sm divide-y divide-border-muted">
            {WORKSPACE_ROWS.map((row) => (
              <div
                key={row.title}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Octicon
                    name={row.icon}
                    className={`h-4 w-4 shrink-0 ${row.iconClass}`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">
                      {row.title}
                    </p>
                    <p className="truncate text-xs text-fg-muted">
                      {row.subtitle}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-fg-muted tabular-nums">
                  {row.metric}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quiet footer */}
        <div className="relative z-10">
          <p className="text-xs text-fg-subtle">
            GitFlow · Repositories, issues, pull requests, and teams.
          </p>
        </div>
      </section>

      {/* Form panel */}
      <section className="relative flex flex-col justify-between bg-bg px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-center justify-between lg:hidden">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity duration-150 hover:opacity-85"
          >
            <Logo className="text-lg" iconClassName="h-5 w-5" />
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-fg-muted transition-colors hover:text-fg whitespace-nowrap"
          >
            Back
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[420px] py-6">
          <div className="rounded-xl border border-border-muted bg-panel p-6 sm:p-8">
            <div className="mb-6">
              <AuthModeTabs />
            </div>
            {children}
          </div>
        </div>

        <p className="text-center text-xs text-fg-subtle lg:hidden">
          GitFlow · Developer workspace
        </p>
      </section>
    </main>
  );
}
