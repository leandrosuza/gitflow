"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  context: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "Pull request #142 approved",
    context: "gitflow/core-app · feat/auth-workspace",
    time: "12m ago",
    read: false,
  },
  {
    id: "n2",
    title: "Sarah Chen mentioned you in an issue",
    context: "react-architecture · #89",
    time: "1h ago",
    read: false,
  },
  {
    id: "n3",
    title: "CI checks passed on main",
    context: "microservices-patterns · 14/14 checks",
    time: "3h ago",
    read: true,
  },
];

export function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = items.filter((item) => !item.read).length;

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

  const markAsRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-none border border-border-muted bg-bg/70 text-fg-muted transition-colors duration-150 cursor-pointer",
          "hover:border-border hover:bg-panel-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          open && "border-border bg-panel-hover text-fg"
        )}
      >
        <svg
          viewBox="0 0 16 16"
          className="h-4 w-4 fill-current"
          aria-hidden
        >
          <path d="M8 16a2 2 0 0 0 1.985-1.75c.017-.137-.097-.25-.235-.25h-3.5c-.138 0-.252.113-.235.25A2 2 0 0 0 8 16ZM3 5a5 5 0 0 1 10 0v2.947c0 .05.015.098.042.139l1.703 2.555A1.519 1.519 0 0 1 13.482 13H2.518a1.516 1.516 0 0 1-1.263-2.36l1.703-2.554A.255.255 0 0 0 3 7.947Zm5-3.5A3.5 3.5 0 0 0 4.5 5v2.947c0 .346-.102.683-.294.97l-1.703 2.556a.017.017 0 0 0-.003.01l.001.006c0 .002.002.004.004.006l.006.004.007.001h10.964l.007-.001.006-.004.004-.006.001-.007a.017.017 0 0 0-.003-.01l-1.703-2.554a1.745 1.745 0 0 1-.294-.97V5A3.5 3.5 0 0 0 8 1.5Z" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-none bg-accent-emphasis px-1 font-mono text-[10px] font-bold text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-none border border-border-muted bg-panel shadow-[0_14px_36px_rgba(1,4,9,0.85)] divide-y divide-border-muted/60"
        >
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm font-semibold text-fg">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-medium text-accent transition-colors hover:text-accent-hover hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border-muted/40">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => markAsRead(item.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-panel-hover cursor-pointer",
                  !item.read && "bg-accent-subtle/40"
                )}
              >
                <div className="min-w-0 space-y-1">
                  <p
                    className={cn(
                      "truncate text-xs font-medium leading-tight",
                      item.read ? "text-fg-muted" : "text-fg"
                    )}
                  >
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-fg-subtle leading-tight">
                    {item.context}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-fg-subtle tabular-nums mt-0.5">
                  {item.time}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
