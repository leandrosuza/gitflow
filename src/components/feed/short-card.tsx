"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CardCover } from "@/components/feed/card-cover";

export interface ShortCardProps {
  title: string;
  author?: string;
  duration: string;
  views: string;
  thumbnail?: string;
  className?: string;
  variant?: "vertical" | "horizontal";
}

export function ShortCard({
  title,
  duration,
  views,
  thumbnail,
  className,
}: ShortCardProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [playing, setPlaying] = useState(false);

  return (
    <article
      className={cn(
        "group relative flex w-full aspect-[9/16] flex-col overflow-hidden rounded-none border border-border-muted bg-panel select-none",
        "transition-all duration-200 hover:border-accent/60",
        className
      )}
    >
      {/* Full-bleed 9:16 visual cover */}
      <div className="absolute inset-0">
        <CardCover
          image={thumbnail}
          className="h-full w-full"
          overlayClassName="bg-gradient-to-t from-black/90 via-black/25 to-black/20"
        />
      </div>

      {/* Primary full-card play/pause trigger */}
      <button
        type="button"
        onClick={() => setPlaying((prev) => !prev)}
        aria-label={`${playing ? "Pause" : "Play"} ${title}`}
        aria-pressed={playing}
        className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      />

      {/* Top bar: duration icon + timestamp */}
      <div className="pointer-events-none relative z-20 flex items-center justify-end p-3">
        <span className="inline-flex items-center gap-1 rounded-none bg-black/60 px-2 py-1 font-mono text-[11px] font-medium text-white/95 tabular-nums backdrop-blur-sm">
          <svg
            viewBox="0 0 16 16"
            className="h-3 w-3 fill-current text-white/80"
            aria-hidden
          >
            <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z" />
          </svg>
          {duration}
        </span>
      </div>

      {/* Center play / pause indicator */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-200",
          playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
          {playing ? (
            <svg viewBox="0 0 16 16" className="h-5 w-5 fill-current" aria-hidden>
              <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="h-5 w-5 fill-current ml-0.5" aria-hidden>
              <path d="M4.2 2.8a.75.75 0 0 1 .78-.03l8 4.75a.75.75 0 0 1 0 1.29l-8 4.75A.75.75 0 0 1 3.85 12.9V3.42a.75.75 0 0 1 .35-.62z" />
            </svg>
          )}
        </div>
      </div>

      {/* Bottom title & icons only (no descriptive block) */}
      <div className="pointer-events-none relative z-20 mt-auto p-4">
        <h3 className="text-sm font-semibold leading-snug text-white line-clamp-2 transition-colors duration-150 group-hover:text-accent-hover">
          {title}
        </h3>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-white/85">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5 fill-current text-white/75"
              aria-hidden
            >
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path
                fillRule="evenodd"
                d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                clipRule="evenodd"
              />
            </svg>
            {views}
          </span>

          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLiked((prev) => !prev)}
              aria-label={liked ? "Unlike short" : "Like short"}
              aria-pressed={liked}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-none transition-colors duration-150 hover:bg-white/15 cursor-pointer",
                liked ? "text-danger-fg" : "text-white/80 hover:text-white"
              )}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden
              >
                <path d="M8 14.25a.75.75 0 0 1-.52-.21C4.52 11.2 1.5 8.63 1.5 5.4A3.4 3.4 0 0 1 4.9 2c1.27 0 2.43.67 3.1 1.72A3.63 3.63 0 0 1 11.1 2a3.4 3.4 0 0 1 3.4 3.4c0 3.23-3.02 5.8-5.98 8.64a.75.75 0 0 1-.52.21Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setSaved((prev) => !prev)}
              aria-label={saved ? "Remove bookmark" : "Bookmark short"}
              aria-pressed={saved}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-none transition-colors duration-150 hover:bg-white/15 cursor-pointer",
                saved ? "text-accent" : "text-white/80 hover:text-white"
              )}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden
              >
                <path d="M3 2.75C3 1.784 3.784 1 4.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 0 1-1.227.579L8 11.722l-3.773 3.107A.75.75 0 0 1 3 14.25V2.75Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle progress line when playing */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0.5 bg-white/15">
        <div
          className={cn(
            "h-full bg-accent transition-all duration-700 ease-out",
            playing ? "w-full" : "w-0 group-hover:w-1/3"
          )}
        />
      </div>
    </article>
  );
}
