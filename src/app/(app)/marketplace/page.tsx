"use client";

import { useMemo, useRef, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/text";
import { Octicon } from "@/components/ui/octicon";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import {
  ClearFiltersButton,
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { toast } from "@/components/ui/toaster";
import { MarketplaceCard } from "@/components/marketplace/marketplace-card";
import { MarketplaceDetailModal } from "@/components/marketplace/marketplace-detail-modal";
import { PublishListingModal } from "@/components/marketplace/publish-listing-modal";
import {
  CATEGORY_META,
  INITIAL_MARKETPLACE_LISTINGS,
  type MarketplaceCategory,
  type MarketplaceFormState,
  type MarketplaceListing,
} from "@/lib/marketplace";
import { OWN_PROFILE } from "@/lib/developers";

type CategoryFilter = "all" | MarketplaceCategory;
type PriceFilter = "all" | "free" | "paid";
type ViewFilter = "all" | "saved" | "own";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "project", label: "Projects" },
  { value: "course", label: "Courses" },
  { value: "service", label: "Services" },
] as const;

const PRICE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
] as const;

const VIEW_OPTIONS = [
  { value: "all", label: "All" },
  { value: "saved", label: "Saved" },
  { value: "own", label: "My Listings" },
] as const;

const SECTION_ORDER: readonly MarketplaceCategory[] = [
  "project",
  "course",
  "service",
];

const CAROUSEL_ITEM =
  "w-[82vw] sm:w-[46vw] lg:w-[calc(31%-0.5rem)] min-h-[380px]";

const EMPTY_FORM: MarketplaceFormState = {
  category: "project",
  title: "",
  description: "",
  price: "79",
  billingUnit: "one-time",
  highlight: "",
  tags: "",
  deliverables: "",
  coverImage: "",
};

function SectionDivider() {
  return (
    <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
  );
}

export default function MarketplacePage() {
  const [listings, setListings] = useState<MarketplaceListing[]>(
    INITIAL_MARKETPLACE_LISTINGS
  );
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [acquiredIds, setAcquiredIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [viewFilter, setViewFilter] = useState<ViewFilter>("all");

  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [form, setForm] = useState<MarketplaceFormState>(EMPTY_FORM);

  const contentTopRef = useRef<HTMLDivElement>(null);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const acquiredSet = useMemo(() => new Set(acquiredIds), [acquiredIds]);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return listings.filter((item) => {
      const isFree = item.billingUnit === "free" || item.price === 0;
      if (priceFilter === "free" && !isFree) return false;
      if (priceFilter === "paid" && isFree) return false;

      if (viewFilter === "saved" && !savedSet.has(item.id)) return false;
      if (viewFilter === "own" && !item.isOwn) return false;

      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.author.name.toLowerCase().includes(q) ||
        item.author.username.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [listings, searchQuery, priceFilter, viewFilter, savedSet]);

  const categoryFiltered = useMemo(() => {
    if (categoryFilter === "all") return baseFiltered;
    return baseFiltered.filter((item) => item.category === categoryFilter);
  }, [baseFiltered, categoryFilter]);

  const visibleSections = useMemo(
    () =>
      SECTION_ORDER.map((category) => ({
        category,
        items: baseFiltered.filter((item) => item.category === category),
      })).filter((section) => section.items.length > 0),
    [baseFiltered]
  );

  const isSectionFeedMode = categoryFilter === "all" && viewFilter === "all";

  const hasActiveFilters = Boolean(
    searchQuery ||
      categoryFilter !== "all" ||
      priceFilter !== "all" ||
      viewFilter !== "all"
  );

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setPriceFilter("all");
    setViewFilter("all");
  };

  const handleViewAll = (category: MarketplaceCategory) => {
    setCategoryFilter(category);
    contentTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleToggleSave = (
    listing: MarketplaceListing,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const exists = savedSet.has(listing.id);
    setSavedIds((prev) =>
      exists ? prev.filter((id) => id !== listing.id) : [...prev, listing.id]
    );
    toast(exists ? "Removed from saved listings." : `"${listing.title}" saved.`);
  };

  const handleAcquire = (listing: MarketplaceListing, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (acquiredSet.has(listing.id)) return;
    setAcquiredIds((prev) => [...prev, listing.id]);

    const verb =
      listing.category === "course"
        ? "Enrolled in"
        : listing.category === "project"
        ? "Access unlocked for"
        : "Service request sent for";
    toast(`${verb} "${listing.title}".`);
  };

  const handleRemoveOwn = (
    listing: MarketplaceListing,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setListings((prev) => prev.filter((item) => item.id !== listing.id));
    setSavedIds((prev) => prev.filter((id) => id !== listing.id));
    toast(`Removed "${listing.title}" from Marketplace.`);
  };

  const handlePublish = () => {
    const cleanTitle = form.title.trim();
    const cleanDescription = form.description.trim();
    if (!cleanTitle || !cleanDescription) return;

    const isFree = form.billingUnit === "free";
    const parsedPrice = isFree ? 0 : Math.max(0, Number(form.price) || 0);
    const effectiveUnit = parsedPrice === 0 ? "free" : form.billingUnit;

    const parsedTags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const parsedDeliverables = form.deliverables
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const fallbackHighlight =
      form.category === "course"
        ? "10 lessons · Self-paced"
        : form.category === "project"
        ? "Full source · MIT License"
        : "5-day delivery";

    const newListing: MarketplaceListing = {
      id: `mkt-own-${Date.now()}`,
      category: form.category,
      title: cleanTitle,
      description: cleanDescription,
      price: parsedPrice,
      billingUnit: effectiveUnit,
      highlight: form.highlight.trim() || fallbackHighlight,
      tags:
        parsedTags.length > 0
          ? parsedTags.slice(0, 6)
          : ["GitFlow", CATEGORY_META[form.category].label],
      deliverables:
        parsedDeliverables.length > 0
          ? parsedDeliverables
          : [
              "Complete documentation and setup guide",
              "Direct GitFlow creator messaging support",
            ],
      rating: 5.0,
      reviewsCount: 1,
      salesCount: 0,
      publishedAt: "Just now",
      coverImage: form.coverImage.trim() || undefined,
      author: {
        name: OWN_PROFILE.name,
        username: OWN_PROFILE.username,
        avatar: OWN_PROFILE.avatar,
        role: OWN_PROFILE.headline,
      },
      isOwn: true,
    };

    setListings((prev) => [newListing, ...prev]);
    setForm(EMPTY_FORM);
    setShowPublishModal(false);
    setCategoryFilter("all");
    setPriceFilter("all");
    setViewFilter("all");
    toast(`"${cleanTitle}" published to Marketplace.`);
  };

  return (
    <div>
      <PageBanner
        eyebrow="Marketplace"
        title="Projects, Courses & Services."
        description="Explore production-ready developer projects, hands-on engineering courses, and specialized consulting services published by the community."
      />

      <div
        ref={contentTopRef}
        className="mx-auto max-w-7xl space-y-20 px-6 py-8 scroll-mt-20"
      >
        <div className="mb-6!">
          <FilterBar>
            <SearchInput
              placeholder="Search projects, courses, services..."
              value={searchQuery}
              onChange={setSearchQuery}
              className="sm:max-w-sm"
            />

            <FilterDivider />

            <FilterGroup
              label="Category"
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={setCategoryFilter}
            />

            <FilterGroup
              label="Price"
              options={PRICE_OPTIONS}
              value={priceFilter}
              onChange={setPriceFilter}
            />

            <FilterDivider className="hidden lg:block" />

            <FilterGroup
              label="Show"
              options={VIEW_OPTIONS}
              value={viewFilter}
              onChange={setViewFilter}
            />

            <ClearFiltersButton
              visible={hasActiveFilters}
              onClick={resetFilters}
            />

            <Button
              size="sm"
              onClick={() => setShowPublishModal(true)}
              className="ml-auto"
            >
              <Octicon name="plus" className="h-4 w-4" />
              Publish Listing
            </Button>
          </FilterBar>
        </div>

        {isSectionFeedMode ? (
          visibleSections.length === 0 ? (
            <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
              <Octicon name="package" className="mb-3 h-8 w-8 text-fg-subtle" />
              <p className="text-sm font-medium text-fg">
                No marketplace listings match your filters.
              </p>
              <p className="mt-1 text-xs text-fg-muted">
                Try clearing your search or publishing a new listing.
              </p>
              <div className="mt-4 flex items-center gap-3">
                {hasActiveFilters && (
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Clear filters
                  </Button>
                )}
                <Button size="sm" onClick={() => setShowPublishModal(true)}>
                  <Octicon name="plus" className="h-4 w-4" />
                  Publish Listing
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-20">
              {visibleSections.map((section, index) => {
                const meta = CATEGORY_META[section.category];

                return (
                  <div key={section.category} className="space-y-20">
                    {index > 0 && <SectionDivider />}

                    <section className="space-y-8">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <Octicon
                            name={meta.icon}
                            size={18}
                            className="shrink-0 text-accent"
                          />
                          <Heading variant="h3">{meta.pluralLabel}</Heading>
                          <span className="font-mono text-xs text-fg-muted tabular-nums">
                            {section.items.length}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleViewAll(section.category)}
                          className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View all
                        </button>
                      </div>

                      <Carousel gap="gap-6">
                        {section.items.map((listing) => (
                          <CarouselItem
                            key={listing.id}
                            minWidth="min-w-0"
                            className={CAROUSEL_ITEM}
                          >
                            <MarketplaceCard
                              listing={listing}
                              saved={savedSet.has(listing.id)}
                              acquired={acquiredSet.has(listing.id)}
                              onOpenDetail={setSelectedListing}
                              onToggleSave={handleToggleSave}
                              onAcquire={handleAcquire}
                              onRemoveOwn={handleRemoveOwn}
                            />
                          </CarouselItem>
                        ))}
                      </Carousel>
                    </section>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <section className="space-y-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Heading variant="h3">
                  {viewFilter === "saved"
                    ? "Saved Listings"
                    : viewFilter === "own"
                    ? "My Listings"
                    : categoryFilter !== "all"
                    ? CATEGORY_META[categoryFilter].pluralLabel
                    : "All Listings"}
                </Heading>
                <span className="font-mono text-xs text-fg-muted tabular-nums">
                  {categoryFiltered.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("all");
                  setViewFilter("all");
                }}
                className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All categories
              </button>
            </div>

            {categoryFiltered.length === 0 ? (
              <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
                <Octicon name="package" className="mb-3 h-8 w-8 text-fg-subtle" />
                <p className="text-sm font-medium text-fg">
                  No listings match this selection.
                </p>
                <p className="mt-1 text-xs text-fg-muted">
                  Try switching categories, clearing filters, or publishing a new
                  item.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Clear filters
                  </Button>
                  <Button size="sm" onClick={() => setShowPublishModal(true)}>
                    <Octicon name="plus" className="h-4 w-4" />
                    Publish Listing
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categoryFiltered.map((listing) => (
                  <div key={listing.id} className="min-w-0 h-full">
                    <MarketplaceCard
                      listing={listing}
                      saved={savedSet.has(listing.id)}
                      acquired={acquiredSet.has(listing.id)}
                      onOpenDetail={setSelectedListing}
                      onToggleSave={handleToggleSave}
                      onAcquire={handleAcquire}
                      onRemoveOwn={handleRemoveOwn}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {selectedListing && (
        <MarketplaceDetailModal
          listing={selectedListing}
          saved={savedSet.has(selectedListing.id)}
          acquired={acquiredSet.has(selectedListing.id)}
          onClose={() => setSelectedListing(null)}
          onToggleSave={handleToggleSave}
          onAcquire={handleAcquire}
          onRemoveOwn={handleRemoveOwn}
        />
      )}

      {showPublishModal && (
        <PublishListingModal
          form={form}
          setForm={setForm}
          onClose={() => setShowPublishModal(false)}
          onPublish={handlePublish}
        />
      )}
    </div>
  );
}
