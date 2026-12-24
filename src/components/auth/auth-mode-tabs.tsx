"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const MODES = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create account" },
] as const;

export function AuthModeTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Authentication mode"
      className="grid grid-cols-2 gap-1 rounded-none bg-canvas-inset p-1"
    >
      {MODES.map((mode) => {
        const active = pathname === mode.href;
        return (
          <Link
            key={mode.href}
            href={mode.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 items-center justify-center rounded-none px-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active
                ? "bg-panel text-fg shadow-sm"
                : "text-fg-muted hover:text-fg"
            )}
          >
            {mode.label}
          </Link>
        );
      })}
    </nav>
  );
}
