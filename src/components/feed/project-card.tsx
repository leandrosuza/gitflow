"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { CardCover } from "@/components/feed/card-cover";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";

export interface ProjectCardProps {
  title: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  issues?: number;
  pullRequests?: number;
  image?: string;
  shareUrl?: string;
  className?: string;
}

export function ProjectCard({
  title,
  description,
  language,
  stars,
  forks,
  issues,
  pullRequests,
  image,
  shareUrl,
  className,
}: ProjectCardProps) {
  const [starred, setStarred] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const displayedStars = stars + (starred ? 1 : 0);

  const handleToggleStar = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !starred;
    setStarred(next);
    toast(next ? `Starred ${title}.` : `Removed star from ${title}.`);
  };

  const handleToggleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !saved;
    setSaved(next);
    toast(next ? `${title} saved.` : `${title} removed from saved.`);
  };

  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const anchorHref = e.currentTarget.closest("a")?.href;
    const urlToCopy =
      shareUrl ??
      anchorHref ??
      (typeof window !== "undefined" ? window.location.href : "");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(urlToCopy);
      }
    } catch {
      // Ignore clipboard errors in restricted iframe contexts
    }

    setCopied(true);
    toast(`Link copied for ${title}.`);
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      copiedTimerRef.current = null;
      setCopied(false);
    }, 1600);
  };

  return (
    <div
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[320px]",
        className,
      )}
    >
      {/* Cover */}
      <CardCover
        image={image}
        className="w-full shrink-0 aspect-[16/9] border-b border-border-muted"
        overlayClassName="bg-gradient-to-t from-panel/75 via-panel/15 to-transparent"
      />

      {/* Body */}
      <div className="relative flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold uppercase tracking-wider text-fg transition-colors group-hover:text-accent">
              {title}
            </h3>
            <Text variant="caption" className="mt-1.5 line-clamp-2 leading-relaxed">
              {description}
            </Text>
          </div>
          <Badge tone="accent" className="shrink-0 text-[11px]">
            {language}
          </Badge>
        </div>

        {/* Metrics & Actions Footer */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-muted pt-3.5 text-xs text-fg-muted">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <button
              type="button"
              onClick={handleToggleStar}
              aria-pressed={starred}
              aria-label={starred ? `Unstar ${title}` : `Star ${title}`}
              title={starred ? "Remove star" : "Star project"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-none border px-2.5 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                starred
                  ? "border-attention-fg/50 bg-attention-muted text-attention-fg"
                  : "border-border-muted bg-canvas-inset text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon
                name="star"
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-colors",
                  starred ? "text-attention-fg" : "text-fg-muted"
                )}
              />
              <span>{displayedStars.toLocaleString("en-US")}</span>
            </button>

            <span
              title="Forks"
              className="inline-flex items-center gap-1.5 tabular-nums"
            >
              <Octicon name="repoForked" className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
              {forks.toLocaleString("en-US")}
            </span>

            {issues !== undefined && (
              <span
                title="Open issues"
                className="inline-flex items-center gap-1.5 tabular-nums"
              >
                <Octicon name="issueOpened" className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
                {issues.toLocaleString("en-US")}
              </span>
            )}

            {pullRequests !== undefined && (
              <span
                title="Pull requests"
                className="inline-flex items-center gap-1.5 tabular-nums"
              >
                <Octicon name="gitPullRequest" className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
                {pullRequests.toLocaleString("en-US")}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
              title={saved ? "Saved" : "Save project"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-none border transition-colors cursor-pointer",
                saved
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-border-muted bg-canvas-inset text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon name="bookmark" className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share ${title}`}
              title={copied ? "Link copied" : "Share project"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-none border transition-colors cursor-pointer",
                copied
                  ? "border-success-fg/50 bg-success-muted text-success-fg"
                  : "border-border-muted bg-canvas-inset text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon name={copied ? "check" : "share"} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
