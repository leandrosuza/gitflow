"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Octicon } from "@/components/ui/octicon";

interface InfiniteScrollSentinelProps {
  onLoadMore: () => void;
  hasMore: boolean;
  totalLoaded: number;
  itemLabel: string;
  autoLoadEnabled?: boolean;
  className?: string;
}

export function InfiniteScrollSentinel({
  onLoadMore,
  hasMore,
  totalLoaded,
  itemLabel,
  autoLoadEnabled = true,
  className = "",
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  const triggerLoadMore = useCallback(() => {
    if (!hasMore || isLoading) return;
    setIsLoading(true);
    timerRef.current = window.setTimeout(() => {
      onLoadMoreRef.current();
      setIsLoading(false);
    }, 320);
  }, [hasMore, isLoading]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || !autoLoadEnabled || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          observer.disconnect();
          triggerLoadMore();
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0.05,
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [autoLoadEnabled, hasMore, isLoading, triggerLoadMore]);

  return (
    <div
      ref={sentinelRef}
      className={`mt-8 flex flex-col items-center justify-center gap-3 border-t border-border-muted pt-6 text-xs text-fg-muted ${className}`}
    >
      {isLoading ? (
        <div className="inline-flex items-center gap-2.5 text-fg">
          <svg
            className="h-4 w-4 animate-spin text-accent"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-90"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
            />
          </svg>
          <span className="font-medium">Loading more {itemLabel}...</span>
        </div>
      ) : hasMore ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="tabular-nums">
            Showing <strong className="font-semibold text-fg">{totalLoaded}</strong>{" "}
            {itemLabel}
          </span>
          <span aria-hidden="true" className="text-fg-subtle">
            ·
          </span>
          <button
            type="button"
            onClick={triggerLoadMore}
            className="inline-flex items-center gap-1.5 rounded-none border border-border-muted bg-panel px-3 py-1.5 text-xs font-medium text-fg hover:border-accent hover:text-accent transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Octicon name="plus" size={12} />
            Load more {itemLabel}
          </button>
        </div>
      ) : (
        <div className="inline-flex items-center gap-2 text-fg-subtle tabular-nums">
          <Octicon name="check" size={13} className="text-success-fg" />
          <span>
            All {totalLoaded} {itemLabel} loaded
          </span>
        </div>
      )}
    </div>
  );
}
