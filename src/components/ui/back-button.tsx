"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";

let navStack: string[] = [];
let initialized = false;
let hasSameOriginReferrer = false;
let lastWasPop = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function initListeners() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  try {
    hasSameOriginReferrer =
      Boolean(document.referrer) &&
      new URL(document.referrer).origin === window.location.origin;
  } catch {
    hasSameOriginReferrer = false;
  }

  window.addEventListener("popstate", () => {
    lastWasPop = true;
  });
}

function recordPath(fullPath: string) {
  if (lastWasPop) {
    lastWasPop = false;
    const matchIndex = navStack.lastIndexOf(fullPath);
    if (matchIndex !== -1) {
      navStack = navStack.slice(0, matchIndex + 1);
    } else {
      navStack = [...navStack, fullPath].slice(-30);
    }
    notifyListeners();
    return;
  }

  if (navStack[navStack.length - 1] === fullPath) return;
  navStack = [...navStack, fullPath].slice(-30);
  notifyListeners();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getPreviousPathSnapshot(): string | null {
  if (navStack.length >= 2) {
    return navStack[navStack.length - 2];
  }
  return null;
}

function getCanGoBackSnapshot(): boolean {
  return navStack.length >= 2 || hasSameOriginReferrer;
}

function getServerNullSnapshot(): null {
  return null;
}

function getServerFalseSnapshot(): boolean {
  return false;
}

export function safeLocalBackPath(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function getBackLabelForPath(
  path: string | null | undefined,
  fallbackLabel: string,
): string {
  if (!path) return fallbackLabel;
  const cleanPath = path.split("?")[0].split("#")[0];

  if (cleanPath === "/feed") return "Back to Feed";
  if (cleanPath === "/projects") return "Back to Projects";
  if (cleanPath.startsWith("/projects/")) return "Back to Project";
  if (cleanPath === "/developers") return "Back to Developers";
  if (cleanPath === "/organizations" || cleanPath === "/teams") {
    return "Back to Organizations";
  }
  if (
    cleanPath.startsWith("/organizations/") ||
    cleanPath.startsWith("/teams/")
  ) {
    return cleanPath === "/organizations/new"
      ? "Back to New Organization"
      : "Back to Organization";
  }
  if (cleanPath === "/tasks") return "Back to Tasks";
  if (cleanPath.startsWith("/tasks/")) return "Back to Task";
  if (cleanPath === "/jobs") return "Back to Jobs";
  if (cleanPath.startsWith("/jobs/")) return "Back to Job";
  if (cleanPath === "/marketplace") return "Back to Marketplace";
  if (cleanPath.startsWith("/marketplace/")) return "Back to Listing";
  if (cleanPath.startsWith("/profile")) return "Back to Profile";
  if (cleanPath.startsWith("/settings")) return "Back to Settings";

  return "Back";
}

/**
 * Tracks in-app navigation so BackButton reliably returns to the actual
 * previous route instead of jumping to a hardcoded section.
 */
export function NavigationTracker() {
  const pathname = usePathname();

  useEffect(() => {
    initListeners();
    const search = typeof window !== "undefined" ? window.location.search : "";
    recordPath(`${pathname}${search}`);
  }, [pathname]);

  return null;
}

interface BackButtonProps {
  fallbackHref: string;
  fallbackLabel?: string;
  className?: string;
  iconClassName?: string;
  showLabel?: boolean;
  ariaLabel?: string;
  children?: React.ReactNode;
}

export function BackButton({
  fallbackHref,
  fallbackLabel = "Back",
  className,
  iconClassName = "h-4 w-4",
  showLabel = true,
  ariaLabel,
  children,
}: BackButtonProps) {
  const router = useRouter();
  const previousPath = useSyncExternalStore(
    subscribe,
    getPreviousPathSnapshot,
    getServerNullSnapshot,
  );
  const canGoBack = useSyncExternalStore(
    subscribe,
    getCanGoBackSnapshot,
    getServerFalseSnapshot,
  );

  const safeFallback = safeLocalBackPath(fallbackHref) ?? "/";
  const resolvedLabel = previousPath
    ? getBackLabelForPath(previousPath, fallbackLabel)
    : fallbackLabel;

  const handleClick = () => {
    if (canGoBack) {
      router.back();
    } else {
      router.push(safeFallback);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? resolvedLabel}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 text-sm text-fg-muted transition-colors hover:text-accent",
        className,
      )}
    >
      {children ?? (
        <>
          <Octicon name="arrowLeft" className={iconClassName} />
          {showLabel && <span>{resolvedLabel}</span>}
        </>
      )}
    </button>
  );
}
