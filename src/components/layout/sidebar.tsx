"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { Octicon } from "@/components/ui/octicon";
import { NAV_ITEMS, isRouteActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const expanded = pinned || hovered || focused;
  const settingsActive = isRouteActive(pathname, "/settings");

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHovered(true);
  };

  const handleMouseLeave = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, 80);
  };

  const handleFocusCapture = () => {
    setFocused(true);
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  return (
    <aside
      aria-label="Primary sidebar"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className={cn(
        "group hidden md:sticky md:top-0 md:z-40 md:flex md:h-screen md:shrink-0 md:flex-col overflow-hidden border-r bg-panel will-change-[width]",
        "transition-[width,border-color] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
        expanded ? "w-60 border-border" : "w-16 border-border-muted"
      )}
    >
      <div className="flex h-16 shrink-0 items-center border-b border-border-muted px-2.5">
        <Link
          href="/feed"
          title={!expanded ? "GitFlow" : undefined}
          className="flex h-10 w-full items-center overflow-hidden whitespace-nowrap transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="flex h-10 w-11 shrink-0 items-center justify-center">
            <Logo
              showText={false}
              iconClassName="h-6 w-6 transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none"
            />
          </span>
          <span
            className={cn(
              "text-lg font-bold tracking-tight text-fg transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
              expanded
                ? "translate-x-0 opacity-100"
                : "-translate-x-1.5 opacity-0 pointer-events-none"
            )}
          >
            GitFlow
          </span>
        </Link>
      </div>

      <nav
        aria-label="Primary navigation"
        className="primer-scrollbar flex-1 overflow-x-hidden overflow-y-auto px-2.5 py-4 space-y-1"
      >
        <div className="flex h-6 items-center overflow-hidden px-3">
          <span
            className={cn(
              "text-[11px] font-semibold uppercase tracking-wider text-fg-subtle whitespace-nowrap transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
              expanded
                ? "translate-x-0 opacity-100"
                : "-translate-x-1.5 opacity-0 pointer-events-none"
            )}
          >
            Workspace
          </span>
        </div>

        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              title={!expanded ? item.label : undefined}
              className={cn(
                "group/item flex h-9 w-full items-center overflow-hidden border text-sm whitespace-nowrap transition-[background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active
                  ? "border-accent-border bg-accent-subtle font-semibold text-fg"
                  : "border-transparent font-medium text-fg-muted hover:border-border-muted hover:bg-panel-hover hover:text-fg"
              )}
            >
              <span className="flex h-full w-[42px] shrink-0 items-center justify-center">
                <Octicon
                  name={item.icon}
                  size={16}
                  className={cn(
                    "transition-transform duration-150 ease-out group-hover/item:scale-110 motion-reduce:transition-none",
                    active
                      ? "text-accent"
                      : "text-fg-muted group-hover/item:text-fg"
                  )}
                />
              </span>
              <span
                className={cn(
                  "min-w-0 truncate pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
                  expanded
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-1.5 opacity-0 pointer-events-none"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-border-muted p-2.5 space-y-1">
        <Link
          href="/settings"
          aria-current={settingsActive ? "page" : undefined}
          title={!expanded ? "Settings" : undefined}
          className={cn(
            "group/item flex h-9 w-full items-center overflow-hidden border text-sm whitespace-nowrap transition-[background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            settingsActive
              ? "border-accent-border bg-accent-subtle font-semibold text-fg"
              : "border-transparent font-medium text-fg-muted hover:border-border-muted hover:bg-panel-hover hover:text-fg"
          )}
        >
          <span className="flex h-full w-[42px] shrink-0 items-center justify-center">
            <Octicon
              name="gear"
              size={16}
              className={cn(
                "transition-transform duration-150 ease-out group-hover/item:scale-110 motion-reduce:transition-none",
                settingsActive
                  ? "text-accent"
                  : "text-fg-muted group-hover/item:text-fg"
              )}
            />
          </span>
          <span
            className={cn(
              "min-w-0 truncate pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
              expanded
                ? "translate-x-0 opacity-100"
                : "-translate-x-1.5 opacity-0 pointer-events-none"
            )}
          >
            Settings
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setPinned((prev) => !prev)}
          aria-pressed={pinned}
          aria-label={pinned ? "Auto-hide sidebar" : "Pin sidebar open"}
          title={pinned ? "Auto-hide sidebar" : "Pin sidebar open"}
          className={cn(
            "group/item flex h-9 w-full items-center overflow-hidden border text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            pinned
              ? "border-accent-border bg-accent-subtle text-fg"
              : "border-transparent text-fg-subtle hover:border-border-muted hover:bg-panel-hover hover:text-fg"
          )}
        >
          <span className="flex h-full w-[42px] shrink-0 items-center justify-center">
            <Octicon
              name="chevronRight"
              size={16}
              className={cn(
                "transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
                expanded ? "rotate-180" : "rotate-0",
                pinned ? "text-accent" : "text-fg-subtle group-hover/item:text-fg"
              )}
            />
          </span>
          <span
            className={cn(
              "flex min-w-0 flex-1 items-center justify-between pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
              expanded
                ? "translate-x-0 opacity-100"
                : "-translate-x-1.5 opacity-0 pointer-events-none"
            )}
          >
            <span className="truncate">{pinned ? "Pinned open" : "Pin open"}</span>
            {pinned && (
              <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden />
            )}
          </span>
        </button>
      </div>
    </aside>
  );
}
