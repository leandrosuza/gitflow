"use client";

import { useEffect, useRef, useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "info" | "danger";

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

const TOAST_EVENT = "gitflow:toast";
const TOAST_DURATION = 4000;

let counter = 0;

export function toast(message: string, tone: ToastTone = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<Toast>(TOAST_EVENT, {
      detail: { id: ++counter, message, tone },
    })
  );
}

const toneStyles: Record<
  ToastTone,
  { icon: "check" | "issueOpened" | "x"; iconClass: string; border: string }
> = {
  success: {
    icon: "check",
    iconClass: "text-success-fg",
    border: "border-success/40",
  },
  info: {
    icon: "issueOpened",
    iconClass: "text-accent",
    border: "border-accent/40",
  },
  danger: {
    icon: "x",
    iconClass: "text-danger-fg",
    border: "border-danger/40",
  },
};

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = (id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((x) => x.id !== id));
  };

  useEffect(() => {
    const timers = timersRef.current;
    const handler = (e: Event) => {
      const t = (e as CustomEvent<Toast>).detail;
      setToasts((prev) => {
        const overflow = prev.slice(0, Math.max(0, prev.length - 3));
        for (const item of overflow) {
          const oldTimer = timers.get(item.id);
          if (oldTimer) {
            clearTimeout(oldTimer);
            timers.delete(item.id);
          }
        }
        return [...prev.slice(-3), t];
      });
      const timer = setTimeout(() => {
        timers.delete(t.id);
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, TOAST_DURATION);
      timers.set(t.id, timer);
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => {
      window.removeEventListener(TOAST_EVENT, handler);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 left-6 z-[60] flex w-[min(360px,calc(100vw-3rem))] flex-col gap-2"
    >
      {toasts.map((t) => {
        const style = toneStyles[t.tone];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex animate-page-enter items-start gap-2.5 rounded-none border bg-panel px-4 py-3 shadow-[0_10px_30px_rgba(1,4,9,0.7)]",
              style.border
            )}
          >
            <Octicon
              name={style.icon}
              className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconClass)}
            />
            <p className="flex-1 text-xs font-medium leading-relaxed text-fg">
              {t.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 text-fg-subtle transition-colors hover:text-fg cursor-pointer"
            >
              <Octicon name="x" className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
