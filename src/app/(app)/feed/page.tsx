"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Heading } from "@/components/ui/text";
import { PageBanner } from "@/components/layout/page-banner";
import { ProjectCard } from "@/components/feed/project-card";
import { ShortCard } from "@/components/feed/short-card";
import { RatedCard } from "@/components/feed/rated-card";
import { DiscoveryCard } from "@/components/feed/discovery-card";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { cn } from "@/lib/utils";
import {
  DISCOVERY_ITEMS,
  RECENT_PROJECTS,
  SHORTS_ITEMS,
  TEAM_PROJECT_ITEMS,
  TOP_RATED_ITEMS,
} from "./feed-data";

const CAROUSEL_ITEM =
  "w-[80vw] sm:w-[46vw] lg:w-[calc(25%-1.125rem)] min-h-[340px]";
const CAROUSEL_ITEM_SHORTS =
  "w-[56vw] sm:w-[32vw] md:w-[23vw] lg:w-[calc(20%-1.2rem)]";

type FeedItem =
  | ({ type: "project" } & (typeof RECENT_PROJECTS)[number])
  | ({ type: "short" } & (typeof SHORTS_ITEMS)[number])
  | ({ type: "resource" } & (typeof TOP_RATED_ITEMS)[number])
  | ({ type: "discovery" } & (typeof DISCOVERY_ITEMS)[number])
  | ({ type: "teamProject" } & (typeof TEAM_PROJECT_ITEMS)[number]);

const FILTER_TAGS = [
  { value: "all", label: "All" },
  { value: "projects", label: "Projects" },
  { value: "teamProjects", label: "Team Projects" },
  { value: "shorts", label: "Shorts" },
  { value: "resources", label: "Resources" },
  { value: "discoveries", label: "Discoveries" },
] as const;

type FeedFilter = (typeof FILTER_TAGS)[number]["value"];

function SectionDivider() {
  return (
    <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
  );
}

export default function FeedPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const contentTopRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 6;

  const query = searchQuery.trim().toLowerCase();
  const matchesQuery = (text?: string) =>
    !query || (text ? text.toLowerCase().includes(query) : false);

  const filteredProjects = RECENT_PROJECTS.filter(
    (p) =>
      matchesQuery(p.title) ||
      matchesQuery(p.description) ||
      matchesQuery(p.language)
  );

  const filteredShorts = SHORTS_ITEMS.filter(
    (s) => matchesQuery(s.title) || matchesQuery(s.author)
  );

  const filteredTopRated = TOP_RATED_ITEMS.filter(
    (r) =>
      matchesQuery(r.title) ||
      matchesQuery(r.description) ||
      matchesQuery(r.category)
  );

  const filteredDiscoveries = DISCOVERY_ITEMS.filter(
    (d) =>
      matchesQuery(d.title) ||
      matchesQuery(d.description) ||
      d.tags.some((t) => matchesQuery(t))
  );

  const filteredTeamProjects = TEAM_PROJECT_ITEMS.filter(
    (p) =>
      matchesQuery(p.title) ||
      matchesQuery(p.description) ||
      matchesQuery(p.language) ||
      matchesQuery(p.teamName)
  );

  const getFilteredData = (): FeedItem[] => {
    switch (activeFilter) {
      case "projects":
        return filteredProjects.map((item) => ({ ...item, type: "project" }));
      case "teamProjects":
        return filteredTeamProjects.map((item) => ({
          ...item,
          type: "teamProject",
        }));
      case "shorts":
        return filteredShorts.map((item) => ({ ...item, type: "short" }));
      case "resources":
        return filteredTopRated.map((item) => ({ ...item, type: "resource" }));
      case "discoveries":
        return filteredDiscoveries.map((item) => ({
          ...item,
          type: "discovery",
        }));
      default:
        return [];
    }
  };

  const filteredData = getFilteredData();
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleViewAll = (filterId: FeedFilter) => {
    setActiveFilter(filterId);
    setCurrentPage(1);
    contentTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderCard = (item: FeedItem) => {
    switch (item.type) {
      case "project":
        return (
          <Link href={`/projects/${item.id}`} className="block w-full h-full min-w-0">
            <ProjectCard {...item} className="w-full h-full" />
          </Link>
        );
      case "short":
        return <ShortCard {...item} variant="vertical" />;
      case "resource":
        return <RatedCard {...item} className="w-full h-full" />;
      case "discovery":
        return <DiscoveryCard {...item} className="w-full h-full" />;
      case "teamProject":
        return (
          <Link
            href={`/teams/${item.teamId}`}
            className="block w-full h-full min-w-0"
          >
            <ProjectCard
              title={item.title}
              description={item.description}
              language={item.language}
              stars={item.stars}
              forks={item.forks}
              issues={item.issues}
              pullRequests={item.pullRequests}
              image={item.image}
              className="w-full h-full"
            />
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Home"
        title="Discover. Collaborate. Build."
        description="Explore thousands of projects, connect with developers, and contribute to the open source community. Your next great project awaits."
      />

      <div
        ref={contentTopRef}
        className="max-w-7xl mx-auto px-6 py-8 space-y-24 scroll-mt-20"
      >
        <div className="mb-6!">
          <FilterBar>
            <SearchInput
              placeholder="Search projects, team projects, resources, discoveries..."
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setCurrentPage(1);
              }}
            />
            <FilterDivider />
            <FilterGroup
              label="Feed"
              options={FILTER_TAGS}
              value={activeFilter}
              onChange={(value) => {
                setActiveFilter(value);
                setCurrentPage(1);
              }}
            />
          </FilterBar>
        </div>

        {activeFilter !== "all" ? (
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <Heading variant="h3">
                {FILTER_TAGS.find((t) => t.value === activeFilter)?.label}
              </Heading>
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            </div>

            <div
              className={cn(
                "grid gap-6",
                activeFilter === "shorts"
                  ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                  : "sm:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {paginatedData.map((item, index) => (
                <div key={`${item.type}-${index}`} className="min-w-0 h-full">
                  {renderCard(item)}
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-none border border-border bg-panel text-xs font-semibold uppercase tracking-wider text-fg-muted hover:text-fg hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted tabular-nums">
                  {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-none border border-border bg-panel text-xs font-semibold uppercase tracking-wider text-fg-muted hover:text-fg hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Recent Projects</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("projects")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <Carousel gap="gap-6">
                {filteredProjects.map((project) => (
                  <CarouselItem
                    key={project.id}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex w-full h-full min-w-0"
                    >
                      <ProjectCard {...project} className="w-full h-full" />
                    </Link>
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Team Projects</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("teamProjects")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <Carousel gap="gap-6">
                {filteredTeamProjects.map((project) => (
                  <CarouselItem
                    key={project.id}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <Link
                      href={`/teams/${project.teamId}`}
                      className="flex w-full h-full min-w-0"
                    >
                      <ProjectCard
                        title={project.title}
                        description={project.description}
                        language={project.language}
                        stars={project.stars}
                        forks={project.forks}
                        issues={project.issues}
                        pullRequests={project.pullRequests}
                        image={project.image}
                        className="w-full h-full"
                      />
                    </Link>
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            <section className="space-y-8">
              <div className="flex items-center justify-between gap-4">
                <Heading variant="h3">Shorts</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("shorts")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap cursor-pointer"
                >
                  View all
                </button>
              </div>

              <Carousel gap="gap-6">
                {filteredShorts.map((short) => (
                  <CarouselItem
                    key={short.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM_SHORTS}
                  >
                    <ShortCard {...short} variant="vertical" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Top Rated</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("resources")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <Carousel gap="gap-6">
                {filteredTopRated.map((item) => (
                  <CarouselItem
                    key={item.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <RatedCard {...item} className="w-full h-full" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Discoveries</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("discoveries")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <Carousel gap="gap-6">
                {filteredDiscoveries.map((discovery) => (
                  <CarouselItem
                    key={discovery.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <DiscoveryCard {...discovery} className="w-full h-full" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
