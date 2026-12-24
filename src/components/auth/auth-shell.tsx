import Link from "next/link";
import { Starfield } from "@/components/auth/starfield";
import { AuthModeTabs } from "@/components/auth/auth-mode-tabs";
import { Logo } from "@/components/ui/logo";
import { PageTransition } from "@/components/layout/page-transition";

const ambientGlowStyle = {
  background:
    "radial-gradient(ellipse 70% 50% at 25% 25%, rgba(31, 111, 235, 0.14), transparent 70%)",
};

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh bg-bg lg:grid-cols-[1.15fr_0.85fr]">
      {/* Brand & workspace preview panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border-muted bg-canvas-inset px-12 py-10 xl:px-16 lg:flex">
        <Starfield className="opacity-50" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={ambientGlowStyle}
        />

        {/* Top navigation */}
        <div className="relative z-10 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity duration-150 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-none"
          >
            <Logo className="text-xl" iconClassName="h-6 w-6" />
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-fg-muted transition-colors duration-150 hover:text-fg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-none"
          >
            Back to overview
          </Link>
        </div>

        {/* Center editorial message */}
        <div className="relative z-10 text-center my-auto">
          <p className="text-sm font-semibold tracking-wide text-accent uppercase">
            Global Developer Network
          </p>
          <h1 className="mt-4 text-4xl xl:text-5xl font-bold tracking-tight text-fg leading-[1.1] text-balance">
            Connect with developers worldwide.
          </h1>
          <p className="mt-6 max-w-lg mx-auto text-base leading-relaxed text-fg-muted">
            Collaborate on open source projects, contribute to repositories, and
            build software together with millions of developers across the globe.
          </p>
        </div>

        {/* Quiet footer */}
        <div className="relative z-10">
          <p className="text-xs text-fg-subtle">
            GitFlow · Connecting developers across the world.
          </p>
        </div>
      </section>

      {/* Form panel */}
      <section className="relative flex flex-col justify-center bg-bg px-5 py-8 sm:px-8 sm:py-10">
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

        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-6">
            <AuthModeTabs />
          </div>
          <PageTransition>{children}</PageTransition>
        </div>

        <p className="text-center text-xs text-fg-subtle lg:hidden">
          GitFlow · Developer workspace
        </p>
      </section>
    </main>
  );
}
