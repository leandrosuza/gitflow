import { Starfield } from "@/components/auth/starfield";
import { ButtonLink } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Logo } from "@/components/ui/logo";
import { PageTransition } from "@/components/layout/page-transition";

const gradientStyle = {
  background:
    "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(31,111,235,0.15), transparent 70%)",
};

const ctaButtonClass = "transition-all duration-300 hover:scale-105";
const secondaryButtonClass = "transition-all duration-300 hover:scale-105";

export default function Home() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-bg text-fg select-none">
      <Starfield />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={gradientStyle}
      />

      {/* Header */}
      <header className="relative z-10 border-b border-border/60 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <span className="transition-opacity hover:opacity-80">
            <Logo className="text-lg" />
          </span>
          <ButtonLink href="/login" variant="ghost" size="sm">
            Sign in
          </ButtonLink>
        </div>
      </header>

      {/* Single centered section */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <PageTransition className="flex flex-col items-center">
          <Text variant="subtle" className="font-semibold tracking-[0.3em] text-accent">
            GitHub API · Open workflow
          </Text>
          <h1 className="mt-6 max-w-3xl text-5xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-6xl">
            Your code,
            <br />
            <span className="text-accent">beautifully</span> in flow
          </h1>
          <Text variant="body" className="mt-6 max-w-xl text-base leading-relaxed">
            Repositories, issues, pull requests and projects — unified in one
            calm workspace. Connect GitHub and start shipping in minutes.
          </Text>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <ButtonLink href="/register" size="lg" className={ctaButtonClass}>
              Get started
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary" size="lg" className={secondaryButtonClass}>
              Sign in
            </ButtonLink>
          </div>
          <Text variant="caption" className="mt-8">
            Free forever · No credit card · 2-minute setup
          </Text>
        </PageTransition>
      </main>
    </div>
  );
}
