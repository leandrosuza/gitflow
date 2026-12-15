"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MOCK_USER } from "@/lib/mock/data";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const menuItemClass =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg";

export function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-border bg-bg py-1 pl-1 pr-2.5 transition-colors hover:border-border-emphasis"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-emphasis text-xs font-bold text-white">
          {MOCK_USER.username.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden text-sm text-fg sm:inline">
          {MOCK_USER.username}
        </span>
        <svg
          viewBox="0 0 16 16"
          className={cn(
            "h-3.5 w-3.5 fill-fg-muted transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden
        >
          <path d="M12.78 5.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 6.28a.75.75 0 0 1 1.06-1.06L8 8.94l3.72-3.72a.75.75 0 0 1 1.06 0Z" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-panel py-1 shadow-[0_8px_24px_rgba(1,4,9,0.6)]"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-fg">
              {MOCK_USER.name}
            </p>
            <p className="truncate text-xs text-fg-muted">{MOCK_USER.email}</p>
          </div>
          <div className="py-1">
            <Link href="/feed" className={menuItemClass} role="menuitem">
              Your profile
            </Link>
          </div>
          <div className="border-t border-border py-1">
            <form action={signOut}>
              <button type="submit" className={menuItemClass} role="menuitem">
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
