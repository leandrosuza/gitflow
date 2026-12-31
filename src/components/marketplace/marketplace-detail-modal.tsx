"use client";

import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { CardCover } from "@/components/feed/card-cover";
import {
  CATEGORY_META,
  formatMarketplacePrice,
  type MarketplaceListing,
} from "@/lib/marketplace";
import { cn } from "@/lib/utils";

interface MarketplaceDetailModalProps {
  listing: MarketplaceListing;
  saved: boolean;
  acquired: boolean;
  onClose: () => void;
  onToggleSave: (listing: MarketplaceListing, e: React.MouseEvent) => void;
  onAcquire: (listing: MarketplaceListing, e: React.MouseEvent) => void;
  onRemoveOwn?: (listing: MarketplaceListing, e: React.MouseEvent) => void;
}

export function MarketplaceDetailModal({
  listing,
  saved,
  acquired,
  onClose,
  onToggleSave,
  onAcquire,
  onRemoveOwn,
}: MarketplaceDetailModalProps) {
  const meta = CATEGORY_META[listing.category];
  const formattedPrice = formatMarketplacePrice(
    listing.price,
    listing.billingUnit
  );

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={listing.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-none border border-border bg-panel shadow-2xl"
      >
        <div className="relative">
          <CardCover
            image={listing.coverImage}
            className="aspect-[16/7] w-full border-b border-border-muted"
            overlayClassName="bg-gradient-to-t from-panel via-panel/25 to-transparent"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-border bg-panel/90 text-fg-muted transition-colors hover:text-fg cursor-pointer"
          >
            <Octicon name="x" size={16} />
          </button>

          <div className="absolute bottom-3 left-6 flex items-center gap-2">
            <Badge
              tone={meta.tone}
              className="border border-border bg-panel/95 px-2.5 py-1 text-[11px]"
            >
              <Octicon name={meta.icon} size={12} />
              {meta.label}
            </Badge>
            <span className="border border-border bg-panel/95 px-2.5 py-1 font-mono text-[11px] text-fg-muted">
              {listing.highlight}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2">
              <h2 className="text-xl font-bold tracking-tight text-fg">
                {listing.title}
              </h2>
              <p className="text-sm leading-relaxed text-fg-muted">
                {listing.description}
              </p>
            </div>

            <div className="shrink-0 border border-border bg-canvas-inset px-4 py-3 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-fg-subtle">
                Price
              </p>
              <p
                className={cn(
                  "mt-0.5 font-mono text-xl font-bold tabular-nums",
                  listing.billingUnit === "free" || listing.price === 0
                    ? "text-success-fg"
                    : "text-fg"
                )}
              >
                {formattedPrice}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border border-border-muted bg-canvas-inset px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              {listing.author.avatar ? (
                <div
                  aria-hidden
                  className="h-9 w-9 shrink-0 border border-border bg-panel bg-cover bg-center"
                  style={{ backgroundImage: `url(${listing.author.avatar})` }}
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-panel text-xs font-bold text-accent">
                  {listing.author.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-fg">
                  {listing.author.name}
                </p>
                <p className="truncate text-xs text-fg-muted">
                  @{listing.author.username} · {listing.author.role}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-fg-muted tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Octicon name="star" size={14} className="text-attention" />
                <span className="font-semibold text-fg">
                  {listing.rating.toFixed(1)}
                </span>
                <span>({listing.reviewsCount})</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Octicon name="people" size={14} />
                {listing.salesCount.toLocaleString("en-US")}
              </span>
              <span>{listing.publishedAt}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-fg-subtle">
              What&apos;s Included
            </h3>
            <ul className="space-y-2 border border-border-muted bg-canvas-inset p-4">
              {listing.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-fg"
                >
                  <Octicon
                    name="check"
                    size={15}
                    className="mt-0.5 shrink-0 text-success-fg"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {listing.tags.map((tag) => (
              <Badge
                key={tag}
                className="rounded-none border border-border bg-canvas-inset px-2.5 py-1 text-[11px]"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-muted pt-4">
            <button
              type="button"
              onClick={(e) => onToggleSave(listing, e)}
              className={cn(
                "inline-flex h-9 items-center gap-2 border px-3.5 text-xs font-semibold transition-colors cursor-pointer",
                saved
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-border bg-panel text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon name="bookmark" size={14} />
              <span>{saved ? "Saved" : "Save for later"}</span>
            </button>

            <div className="flex items-center gap-2.5">
              {listing.isOwn && onRemoveOwn && (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={(e) => {
                    onRemoveOwn(listing, e);
                    onClose();
                  }}
                >
                  <Octicon name="trash" size={14} />
                  Remove Listing
                </Button>
              )}

              <Button type="button" variant="secondary" onClick={onClose}>
                Close
              </Button>

              {!listing.isOwn &&
                (acquired ? (
                  <Button type="button" variant="secondary" disabled>
                    <Octicon name="check" size={14} className="text-success-fg" />
                    {meta.acquiredLabel}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={(e) => onAcquire(listing, e)}
                  >
                    {meta.actionLabel}
                  </Button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
