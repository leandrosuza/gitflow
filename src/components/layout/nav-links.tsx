"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { NAV_ITEMS, isRouteActive, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

const EXTRA_ROUTES: readonly NavItem[] = [
  { href: "/settings", label: "Settings", icon: "gear" },
  { href: "/profile", label: "Profile", icon: "person" },
];

function resolveCurrentLabel(pathname: string): string {
  const match = [...NAV_ITEMS, ...EXTRA_ROUTES].find((item) =>
    isRouteActive(pathname, item.href)
  );
  if (match) return match.label;

  const firstSegment = pathname.split("/").filter(Boolean)[0];
  if (!firstSegment) return "Workspace";

  return firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1);
}

export function HeaderBreadcrumb() {
  const pathname = usePathname();
  const currentLabel = resolveCurrentLabel(pathname);

  return (
    <div className="hidden min-w-0 items-center gap-2 text-sm md:flex">
      <span className="shrink-0 text-fg-subtle">Workspace</span>
      <span aria-hidden="true" className="shrink-0 text-border-emphasis">
        /
      </span>
      <span className="truncate font-semibold text-fg">{currentLabel}</span>
    </div>
  );
}

const MOBILE_ITEMS: readonly NavItem[] = [
  ...NAV_ITEMS,
  { href: "/settings", label: "Settings", icon: "gear" },
];

export function MobileNav() {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const open = openPathname === pathname;

  useEffect(() => {
    if (!open) return;

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPathname(null);
    };

    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenPathname(null);
      }
    };

    document.addEventListener("keydown", onEscape);
    document.addEventListener("mousedown", onClickOutside);

    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="md:hidden">
      <button
        type="button"
        onClick={() =>
          setOpenPathname((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-none border border-border-muted bg-bg/70 text-fg-muted transition-colors duration-150 cursor-pointer",
          "hover:border-border hover:bg-panel-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          open && "border-border bg-panel-hover text-fg"
        )}
      >
        {open ? (
          <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden>
            <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden>
            <path d="M1 2.75A.75.75 0 0 1 1.75 2h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 2.75Zm0 5A.75.75 0 0 1 1.75 7h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 7.75ZM1.75 12h12.5a.75.75 0 0 1 0 1.5H1.75a.75.75 0 0 1 0-1.5Z" />
          </svg>
        )}
      </button>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 top-16 z-40 border-b border-border bg-panel px-4 py-3 shadow-[0_14px_36px_rgba(1,4,9,0.85)]"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {MOBILE_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenPathname(null)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center justify-between gap-2 border px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
                    active
                      ? "border-accent-border bg-accent-subtle text-fg font-semibold"
                      : "border-border-muted/60 bg-bg/50 text-fg-muted hover:border-border hover:text-fg"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Octicon
                      name={item.icon}
                      size={15}
                      className={cn(
                        "shrink-0",
                        active ? "text-accent" : "text-fg-muted"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {active && (
                    <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
