"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardCover } from "@/components/feed/card-cover";
import { MarkdownContent } from "@/components/projects/markdown-content";
import { toast } from "@/components/ui/toaster";
import {
  CATEGORY_META,
  formatMarketplacePrice,
  getListingDetailContent,
} from "@/lib/marketplace";
import {
  acquireMarketplaceListing,
  addMarketplaceComment,
  removeMarketplaceListing,
  toggleMarketplaceCommentLike,
  toggleSavedMarketplaceListing,
  useAcquiredMarketplaceIds,
  useExtraMarketplaceComments,
  useLikedMarketplaceCommentIds,
  useMarketplaceListings,
  useSavedMarketplaceIds,
} from "@/lib/marketplace-actions";
import { OWN_PROFILE } from "@/lib/developers";
import { cn } from "@/lib/utils";

export default function MarketplaceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listings = useMarketplaceListings();
  const savedIds = useSavedMarketplaceIds();
  const acquiredIds = useAcquiredMarketplaceIds();
  const extraCommentsMap = useExtraMarketplaceComments();
  const likedCommentIds = useLikedMarketplaceCommentIds();

  const [followingAuthor, setFollowingAuthor] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const listing = useMemo(
    () => listings.find((item) => item.id === params.id),
    [listings, params.id]
  );

  const relatedListings = useMemo(() => {
    if (!listing) return [];
    return listings
      .filter(
        (item) => item.category === listing.category && item.id !== listing.id
      )
      .slice(0, 3);
  }, [listings, listing]);

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <div className="border border-border bg-panel p-10 space-y-4">
          <Octicon
            name="package"
            size={32}
            className="mx-auto text-fg-subtle"
          />
          <h1 className="text-xl font-bold text-fg">Listing not found</h1>
          <p className="text-sm text-fg-muted">
            This marketplace item may have been removed or the link is no longer
            valid.
          </p>
          <div className="pt-2">
            <Link href="/marketplace">
              <Button>
                <Octicon name="arrowLeft" size={14} />
                Back to Marketplace
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const meta = CATEGORY_META[listing.category];
  const detail = getListingDetailContent(listing);
  const formattedPrice = formatMarketplacePrice(
    listing.price,
    listing.billingUnit
  );
  const isFree = listing.billingUnit === "free" || listing.price === 0;
  const saved = savedIds.has(listing.id);
  const acquired = acquiredIds.has(listing.id);
  const comments = [
    ...(extraCommentsMap[listing.id] ?? []),
    ...detail.initialComments,
  ];
  const displayedSales = listing.salesCount + (acquired ? 1 : 0);

  const metricLabel =
    listing.category === "course"
      ? "Students"
      : listing.category === "project"
      ? "Downloads"
      : "Clients";

  const handleToggleSave = () => {
    const nowSaved = toggleSavedMarketplaceListing(listing.id);
    toast(
      nowSaved ? `"${listing.title}" saved.` : "Removed from saved listings."
    );
  };

  const handleAcquire = () => {
    if (listing.isOwn || acquired) return;
    const added = acquireMarketplaceListing(listing.id);
    if (!added) return;

    const verb =
      listing.category === "course"
        ? "Enrolled in"
        : listing.category === "project"
        ? "Access unlocked for"
        : "Service request sent for";
    toast(`${verb} "${listing.title}".`);
  };

  const handleRemoveOwn = () => {
    removeMarketplaceListing(listing.id);
    toast(`Removed "${listing.title}" from Marketplace.`);
    router.push("/marketplace");
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      toast("Link ready to share.");
    }

    setCopied(true);
    toast(`Link copied for "${listing.title}".`);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1600);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content) return;

    addMarketplaceComment(listing.id, {
      id: `comment-${Date.now()}`,
      author: OWN_PROFILE.name,
      authorUsername: OWN_PROFILE.username,
      authorAvatar: OWN_PROFILE.avatar,
      timestamp: "Just now",
      content,
      likes: 0,
    });
    setNewComment("");
    toast("Review posted.");
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
          <Link href="/marketplace">
            <Button
              variant="secondary"
              size="sm"
              className="border-border-muted bg-panel"
            >
              <Octicon name="arrowLeft" className="h-4 w-4" />
              Back to Marketplace
            </Button>
          </Link>
          <span className="font-mono text-base font-bold text-fg tabular-nums">
            {formattedPrice}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 flex flex-col gap-4">
              <div className="space-y-2">
                <Link href="/marketplace" className="block">
                  <Button
                    variant="secondary"
                    className="w-full justify-start border-border-muted bg-panel"
                  >
                    <Octicon name="arrowLeft" className="mr-2 h-4 w-4" />
                    Back to Marketplace
                  </Button>
                </Link>
                <Link
                  href={`/marketplace?category=${listing.category}`}
                  className="block"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-xs text-fg-muted"
                  >
                    <Octicon name={meta.icon} className="mr-2 h-3.5 w-3.5" />
                    Browse all {meta.pluralLabel}
                  </Button>
                </Link>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <div className="mb-3 flex items-center gap-3">
                  {listing.author.avatar ? (
                    <div
                      aria-hidden
                      className="h-12 w-12 shrink-0 rounded-full border border-border bg-canvas-inset bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${listing.author.avatar})`,
                      }}
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-canvas-inset text-sm font-bold text-accent">
                      {listing.author.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link
                      href={`/profile?developer=${listing.author.username}&from=marketplace`}
                      className="block truncate text-sm font-semibold text-fg hover:text-accent"
                    >
                      {listing.author.name}
                    </Link>
                    <p className="truncate text-xs text-fg-muted">
                      @{listing.author.username}
                    </p>
                  </div>
                </div>

                <p className="mb-3 text-xs leading-relaxed text-fg-muted">
                  {listing.author.role}
                </p>

                <div className="mb-3 flex items-center gap-4 text-xs text-fg-muted tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Octicon name="star" size={12} className="text-attention" />
                    {listing.rating.toFixed(1)} rating
                  </span>
                  <span>
                    {displayedSales.toLocaleString("en-US")}{" "}
                    {metricLabel.toLowerCase()}
                  </span>
                </div>

                <Button
                  variant={followingAuthor ? "primary" : "secondary"}
                  onClick={() => {
                    const next = !followingAuthor;
                    setFollowingAuthor(next);
                    toast(
                      next
                        ? `Following ${listing.author.name}.`
                        : `Unfollowed ${listing.author.name}.`
                    );
                  }}
                  className="w-full border-border-muted bg-panel-hover text-xs"
                >
                  <Octicon
                    name={followingAuthor ? "check" : "plus"}
                    className="mr-1 h-3 w-3"
                  />
                  {followingAuthor ? "Following" : "Follow Creator"}
                </Button>
              </div>

              {relatedListings.length > 0 && (
                <div className="rounded-none border border-border-muted bg-panel p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    More {meta.pluralLabel}
                  </h3>
                  <div className="space-y-3">
                    {relatedListings.map((item) => (
                      <Link
                        key={item.id}
                        href={`/marketplace/${item.id}`}
                        className="group block border-b border-border-muted pb-3 last:border-b-0 last:pb-0"
                      >
                        <p className="line-clamp-2 text-xs font-medium text-fg transition-colors group-hover:text-accent">
                          {item.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-fg-muted tabular-nums">
                          <span>
                            {formatMarketplacePrice(
                              item.price,
                              item.billingUnit
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Octicon
                              name="star"
                              size={11}
                              className="text-attention"
                            />
                            {item.rating.toFixed(1)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          <main className="min-w-0 space-y-6">
            <article>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
                <Badge tone={meta.tone} className="text-[11px]">
                  <Octicon name={meta.icon} size={12} />
                  {meta.label}
                </Badge>
                <span>·</span>
                <span>Published {listing.publishedAt}</span>
                <span>·</span>
                <span className="font-mono text-fg">{listing.highlight}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Octicon name="star" size={12} className="text-attention" />
                  <span className="font-semibold text-fg">
                    {listing.rating.toFixed(1)}
                  </span>
                  <span>({listing.reviewsCount} reviews)</span>
                </span>
              </div>

              <h1 className="mb-3 text-3xl font-bold leading-tight text-fg sm:text-4xl">
                {listing.title}
              </h1>

              <p className="mb-4 text-base leading-relaxed text-fg-muted">
                {listing.description}
              </p>

              <div className="mb-6 flex flex-wrap gap-2">
                {listing.tags.map((tag) => (
                  <Badge
                    key={tag}
                    className="border border-border-muted bg-panel-hover text-xs font-medium text-accent-hover"
                  >
                    {tag.toUpperCase()}
                  </Badge>
                ))}
              </div>

              <div className="relative mb-8 overflow-hidden rounded-none border border-border-muted">
                <CardCover
                  image={listing.coverImage}
                  className="h-64 w-full sm:h-80"
                  overlayClassName="bg-gradient-to-t from-bg/70 via-bg/15 to-transparent"
                />
              </div>

              <section id="breakdown" className="mb-8 space-y-4">
                <div className="flex items-center justify-between border-b border-border-muted pb-2.5">
                  <h2 className="text-xl font-semibold text-fg">
                    {detail.breakdownTitle}
                  </h2>
                  <span className="font-mono text-xs text-fg-muted tabular-nums">
                    {detail.breakdownItems.length} sections
                  </span>
                </div>

                <div className="divide-y divide-border-muted border border-border-muted bg-panel">
                  {detail.breakdownItems.map((item) => (
                    <div
                      key={item.code}
                      className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="border border-border bg-canvas-inset px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
                            {item.code}
                          </span>
                          <h3 className="text-sm font-semibold text-fg">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-xs leading-relaxed text-fg-muted">
                          {item.summary}
                        </p>
                      </div>

                      <span className="shrink-0 font-mono text-xs text-fg-subtle">
                        {item.meta}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section id="deliverables" className="mb-8 space-y-4">
                <h2 className="text-xl font-semibold text-fg">
                  What&apos;s Included
                </h2>
                <ul className="grid gap-2.5 border border-border-muted bg-panel p-4 sm:grid-cols-2">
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
              </section>

              <MarkdownContent source={detail.markdown} />

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-muted pt-6">
                <div className="flex items-center gap-3">
                  {listing.isOwn ? (
                    <Badge tone="accent" className="px-3 py-1.5 text-xs">
                      Published by you
                    </Badge>
                  ) : acquired ? (
                    <Button variant="secondary" disabled className="gap-2">
                      <Octicon
                        name="check"
                        className="h-4 w-4 text-success-fg"
                      />
                      {meta.acquiredLabel}
                    </Button>
                  ) : (
                    <Button onClick={handleAcquire} className="gap-2">
                      <Octicon name={meta.icon} className="h-4 w-4" />
                      {meta.actionLabel}
                    </Button>
                  )}

                  <span className="font-mono text-sm font-bold text-fg tabular-nums">
                    {formattedPrice}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    onClick={handleShare}
                    className="gap-2"
                  >
                    <Octicon
                      name={copied ? "check" : "share"}
                      className="h-4 w-4"
                    />
                    {copied ? "Copied" : "Share"}
                  </Button>
                  <Button
                    variant={saved ? "primary" : "secondary"}
                    onClick={handleToggleSave}
                    aria-label={saved ? "Unsave listing" : "Save listing"}
                  >
                    <Octicon name="bookmark" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>

            <section id="comments" className="border-t border-border-muted pt-8">
              <h2 className="mb-6 text-xl font-semibold text-fg">
                Reviews & Discussion ({comments.length})
              </h2>

              <form onSubmit={handleCommentSubmit} className="mb-8">
                <div className="flex gap-3">
                  {OWN_PROFILE.avatar ? (
                    <div
                      aria-hidden
                      className="h-10 w-10 shrink-0 rounded-full border border-border bg-panel-hover bg-cover bg-center"
                      style={{ backgroundImage: `url(${OWN_PROFILE.avatar})` }}
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-hover">
                      <span className="text-sm font-bold text-accent-hover">
                        {OWN_PROFILE.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Ask a question or leave a review about this listing..."
                      className="w-full resize-none rounded-none border border-border-muted bg-bg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent"
                      rows={3}
                    />
                    <div className="mt-2 flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={!newComment.trim()}
                        className="text-sm"
                      >
                        Post Review
                      </Button>
                    </div>
                  </div>
                </div>
              </form>

              <div className="space-y-6">
                {comments.map((comment) => {
                  const isLiked = likedCommentIds.has(comment.id);
                  const likeCount = comment.likes + (isLiked ? 1 : 0);

                  return (
                    <div key={comment.id} className="flex gap-3">
                      {comment.authorAvatar ? (
                        <div
                          aria-hidden
                          className="h-10 w-10 shrink-0 rounded-full border border-border bg-panel bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${comment.authorAvatar})`,
                          }}
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-hover text-xs font-bold text-accent">
                          {comment.author.charAt(0)}
                        </div>
                      )}

                      <div className="flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-sm font-semibold text-fg">
                            {comment.author}
                          </span>
                          <span className="font-mono text-xs text-fg-subtle">
                            @{comment.authorUsername}
                          </span>
                          <span className="text-xs text-fg-muted">
                            · {comment.timestamp}
                          </span>
                        </div>
                        <p className="mb-2 text-sm leading-relaxed text-fg">
                          {comment.content}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-fg-muted">
                          <button
                            type="button"
                            onClick={() =>
                              toggleMarketplaceCommentLike(comment.id)
                            }
                            className={cn(
                              "flex items-center gap-1 transition-colors cursor-pointer",
                              isLiked
                                ? "text-accent"
                                : "hover:text-accent-hover"
                            )}
                          >
                            <Octicon name="thumbsup" className="h-4 w-4" />
                            <span className="tabular-nums">{likeCount}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </main>

          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-4">
              <div className="rounded-none border border-border-muted bg-panel p-4 space-y-4">
                <div className="flex items-baseline justify-between border-b border-border-muted pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    {listing.category === "service" ? "Rate" : "Price"}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-2xl font-bold tabular-nums",
                      isFree ? "text-success-fg" : "text-fg"
                    )}
                  >
                    {formattedPrice}
                  </span>
                </div>

                <div className="space-y-2">
                  {listing.isOwn ? (
                    <Button
                      variant="danger"
                      onClick={handleRemoveOwn}
                      className="w-full justify-center gap-2"
                    >
                      <Octicon name="trash" className="h-4 w-4" />
                      Remove Listing
                    </Button>
                  ) : acquired ? (
                    <Button
                      variant="secondary"
                      disabled
                      className="w-full justify-center gap-2"
                    >
                      <Octicon
                        name="check"
                        className="h-4 w-4 text-success-fg"
                      />
                      {meta.acquiredLabel}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleAcquire}
                      className="w-full justify-center gap-2"
                    >
                      <Octicon name={meta.icon} className="h-4 w-4" />
                      {meta.actionLabel}
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    onClick={handleToggleSave}
                    className="w-full justify-start gap-2"
                  >
                    <Octicon name="bookmark" className="h-4 w-4" />
                    <span>{saved ? "Saved" : "Save for later"}</span>
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={handleShare}
                    className="w-full justify-start gap-2"
                  >
                    <Octicon
                      name={copied ? "check" : "share"}
                      className="h-4 w-4"
                    />
                    <span>{copied ? "Link Copied" : "Share Listing"}</span>
                  </Button>
                </div>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Details
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="mb-1 text-xs text-fg-muted">Topics</p>
                    <div className="flex flex-wrap gap-1">
                      {listing.tags.map((tag) => (
                        <Badge
                          key={tag}
                          className="border border-border-muted bg-panel-hover text-xs text-fg-muted"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {detail.specs.map((spec) => (
                    <div key={spec.label} className="flex justify-between gap-2">
                      <span className="text-fg-muted">{spec.label}</span>
                      <span className="text-right text-fg">{spec.value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2">
                    <span className="text-fg-muted">{metricLabel}</span>
                    <span className="tabular-nums text-fg">
                      {displayedSales.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-fg-muted">Published</span>
                    <span className="text-fg">{listing.publishedAt}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Table of Contents
                </h3>
                <nav className="space-y-2">
                  {detail.toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block text-sm text-fg-muted transition-colors hover:text-accent-hover"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 space-y-4 lg:hidden">
          <div className="rounded-none border border-border-muted bg-panel p-4">
            <div className="mb-3 flex items-center gap-3">
              {listing.author.avatar ? (
                <div
                  aria-hidden
                  className="h-12 w-12 shrink-0 rounded-full border border-border bg-canvas-inset bg-cover bg-center"
                  style={{ backgroundImage: `url(${listing.author.avatar})` }}
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-canvas-inset text-sm font-bold text-accent">
                  {listing.author.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {listing.author.name}
                </p>
                <p className="text-xs text-fg-muted">
                  @{listing.author.username} · {listing.author.role}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={followingAuthor ? "primary" : "secondary"}
                size="sm"
                onClick={() => setFollowingAuthor((prev) => !prev)}
              >
                {followingAuthor ? "Following" : "Follow"}
              </Button>
              <Link
                href={`/profile?developer=${listing.author.username}&from=marketplace`}
                className="block"
              >
                <Button variant="secondary" size="sm" className="w-full">
                  View Profile
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-none border border-border-muted bg-panel p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Details
            </h3>
            <div className="space-y-2.5 text-sm">
              {detail.specs.map((spec) => (
                <div key={spec.label} className="flex justify-between gap-2">
                  <span className="text-fg-muted">{spec.label}</span>
                  <span className="text-right text-fg">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
