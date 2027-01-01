"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Octicon } from "@/components/ui/octicon";
import { CardCover } from "@/components/feed/card-cover";
import {
  CATEGORY_META,
  formatMarketplacePrice,
  type MarketplaceListing,
} from "@/lib/marketplace";
import { cn, safeMediaUrl } from "@/lib/utils";

interface MarketplaceCardProps {
  listing: MarketplaceListing;
  saved: boolean;
  acquired: boolean;
  onToggleSave: (listing: MarketplaceListing, e: React.MouseEvent) => void;
  onAcquire: (listing: MarketplaceListing, e: React.MouseEvent) => void;
  onRemoveOwn?: (listing: MarketplaceListing, e: React.MouseEvent) => void;
}

export function MarketplaceCard({
  listing,
  saved,
  acquired,
  onToggleSave,
  onAcquire,
  onRemoveOwn,
}: MarketplaceCardProps) {
  const router = useRouter();
  const meta = CATEGORY_META[listing.category];
  const formattedPrice = formatMarketplacePrice(
    listing.price,
    listing.billingUnit
  );
  const detailHref = `/marketplace/${listing.id}`;
  const safeAuthorAvatar = safeMediaUrl(listing.author.avatar);

  return (
    <Card
      onClick={() => router.push(detailHref)}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden transition-colors hover:border-border-emphasis"
    >
      <div className="relative">
        <CardCover
          image={listing.coverImage}
          className="aspect-[16/9] w-full shrink-0 border-b border-border-muted"
          overlayClassName="bg-gradient-to-t from-panel/80 via-panel/15 to-transparent"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 border border-border bg-panel/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-fg">
            <Octicon
              name={meta.icon}
              size={12}
              className={cn(
                listing.category === "course" && "text-accent",
                listing.category === "project" && "text-done",
                listing.category === "service" && "text-success-fg"
              )}
            />
            {meta.label}
          </span>
          {listing.isOwn && (
            <span className="border border-accent-border bg-accent-subtle px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Your Listing
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            {safeAuthorAvatar ? (
              <div
                aria-hidden
                className="h-7 w-7 shrink-0 border border-border bg-canvas-inset bg-cover bg-center"
                style={{ backgroundImage: `url(${safeAuthorAvatar})` }}
              />
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-border bg-canvas-inset text-[10px] font-bold text-accent">
                {listing.author.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-fg">
                {listing.author.name}
              </p>
              <p className="truncate font-mono text-[11px] text-fg-subtle">
                @{listing.author.username}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 font-mono text-xs text-fg-muted tabular-nums">
            <Octicon name="star" size={13} className="text-attention" />
            <span className="font-semibold text-fg">
              {listing.rating.toFixed(1)}
            </span>
            <span className="text-fg-subtle">({listing.reviewsCount})</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Link
            href={detailHref}
            onClick={(e) => e.stopPropagation()}
            className="block"
          >
            <h3 className="line-clamp-2 text-sm font-semibold text-fg transition-colors group-hover:text-accent">
              {listing.title}
            </h3>
          </Link>
          <p className="line-clamp-2 text-xs leading-relaxed text-fg-muted">
            {listing.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg">
            <Octicon name={meta.icon} size={13} className="text-fg-subtle" />
            {listing.highlight}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-fg-subtle tabular-nums">
            <Octicon name="people" size={13} />
            {listing.salesCount.toLocaleString("en-US")}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {listing.tags.slice(0, 4).map((tag) => (
            <Badge
              key={tag}
              className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]"
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-muted pt-3.5">
          <div className="min-w-0">
            <span
              className={cn(
                "font-mono text-base font-bold tabular-nums",
                listing.billingUnit === "free" || listing.price === 0
                  ? "text-success-fg"
                  : "text-fg"
              )}
            >
              {formattedPrice}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => onToggleSave(listing, e)}
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved" : "Save listing"}
              title={saved ? "Saved" : "Save listing"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-none border transition-colors cursor-pointer",
                saved
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-border bg-panel text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon name="bookmark" size={14} />
            </button>

            {listing.isOwn && onRemoveOwn ? (
              <button
                type="button"
                onClick={(e) => onRemoveOwn(listing, e)}
                aria-label="Delete listing"
                title="Remove listing"
                className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-border bg-panel text-fg-muted transition-colors hover:border-danger hover:text-danger-fg cursor-pointer"
              >
                <Octicon name="trash" size={14} />
              </button>
            ) : null}

            {listing.isOwn ? (
              <Link href={detailHref} onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="secondary">
                  Details
                </Button>
              </Link>
            ) : acquired ? (
              <Link href={detailHref} onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="secondary">
                  <Octicon name="check" size={14} className="text-success-fg" />
                  {meta.acquiredLabel}
                </Button>
              </Link>
            ) : (
              <Button size="sm" onClick={(e) => onAcquire(listing, e)}>
                {meta.actionLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
