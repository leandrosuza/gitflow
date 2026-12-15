"use client";

import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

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
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      setCanScrollLeft(scrollRef.current.scrollLeft > 0);
      setCanScrollRight(
        scrollRef.current.scrollLeft <
          scrollRef.current.scrollWidth - scrollRef.current.clientWidth
      );
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const buttonClass =
    "absolute top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full border border-border/50 bg-panel/90 backdrop-blur-md shadow-xl transition-all duration-300 flex items-center justify-center text-fg-muted hover:text-fg hover:border-accent/50 hover:shadow-accent/20 hover:scale-110 disabled:opacity-0 disabled:pointer-events-none opacity-0 group-hover/carousel:opacity-100 lg:opacity-100";

  return (
    <div className={cn("relative group/carousel", className)}>
      {/* Left button */}
      <button
        type="button"
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        className={cn(buttonClass, "-left-6")}
        aria-label="Scroll left"
      >
        <svg viewBox="0 0 16 16" className="h-5 w-5 fill-current" aria-hidden>
          <path d="M10.78 12.78a.75.75 0 0 1-1.06 0L4.47 7.53a.75.75 0 0 1 0-1.06l5.25-5.25a.75.75 0 1 1 1.06 1.06L5.53 7l5.25 5.25a.75.75 0 0 1 0 1.06Z" />
        </svg>
      </button>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={cn(
          "flex overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4",
          "no-scrollbar",
          gap,
        )}
      >
        {children}
      </div>

      {/* Right button */}
      <button
        type="button"
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        className={cn(buttonClass, "-right-6")}
        aria-label="Scroll right"
      >
        <svg viewBox="0 0 16 16" className="h-5 w-5 fill-current" aria-hidden>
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
        "flex h-full flex-shrink-0 snap-start",
        minWidth,
        className,
      )}
    >
      {children}
    </div>
  );
}
