"use client";

import { cn } from "@/lib/utils";
import { useState, useRef, useEffect, useCallback } from "react";

export function Carousel({
  children,
  className,
  gap = "gap-4",
}: {
  children: React.ReactNode;
  className?: string;
  gap?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll > 2 && el.scrollLeft < maxScroll - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const raf = requestAnimationFrame(checkScroll);
    const timer = window.setTimeout(checkScroll, 150);
    window.addEventListener("resize", checkScroll);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(checkScroll)
        : null;
    observer?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("resize", checkScroll);
      observer?.disconnect();
    };
  }, [checkScroll, children]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 0) return;

    const step = Math.max(Math.round(el.clientWidth * 0.75), 280);
    const nextLeft =
      direction === "left"
        ? Math.max(0, el.scrollLeft - step)
        : Math.min(maxScroll, el.scrollLeft + step);

    el.scrollTo({
      left: nextLeft,
      behavior: "smooth",
    });

    setCanScrollLeft(nextLeft > 2);
    setCanScrollRight(nextLeft < maxScroll - 2);
  };

  const buttonClass =
    "absolute top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-panel/95 text-fg shadow-lg backdrop-blur-md transition-all duration-150 hover:border-accent hover:bg-panel-hover hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:text-fg cursor-pointer";

  return (
    <div className={cn("relative group/carousel", className)}>
      {/* Previous (<) button */}
      <button
        type="button"
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        className={cn(buttonClass, "left-2 lg:-left-5")}
        aria-label="Scroll left"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden>
          <path d="M10.78 12.78a.75.75 0 0 1-1.06 0L4.47 7.53a.75.75 0 0 1 0-1.06l5.25-5.25a.75.75 0 1 1 1.06 1.06L5.53 7l5.25 5.25a.75.75 0 0 1 0 1.06Z" />
        </svg>
      </button>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={cn(
          "flex overflow-x-auto pb-2",
          "no-scrollbar",
          gap
        )}
      >
        {children}
      </div>

      {/* Next (>) button */}
      <button
        type="button"
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        className={cn(buttonClass, "right-2 lg:-right-5")}
        aria-label="Scroll right"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden>
          <path d="M5.22 12.78a.75.75 0 0 0 1.06 0l5.25-5.25a.75.75 0 0 0 0-1.06L6.28 1.22a.75.75 0 1 0-1.06 1.06L10.47 7l-5.25 5.25a.75.75 0 0 0 0 1.06Z" />
        </svg>
      </button>
    </div>
  );
}

export function CarouselItem({
  children,
  className,
  minWidth = "min-w-[280px]",
}: {
  children: React.ReactNode;
  className?: string;
  minWidth?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-shrink-0",
        minWidth,
        className
      )}
    >
      {children}
    </div>
  );
}
