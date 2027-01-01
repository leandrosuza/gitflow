"use client";

import { useMemo, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { TeamCard } from "@/components/feed/team-card";
import { Octicon } from "@/components/ui/octicon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/text";
import {
  ClearFiltersButton,
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { toast } from "@/components/ui/toaster";
import { getTeamLevelFromXP, type TeamLevel } from "@/lib/levels";
import {
  toggleOrganizationMembership,
  useOrganizationsStore,
} from "@/lib/organizations-store";

type ShowFilter = "all" | "joined" | "open" | "popular";
type LevelFilter = "All" | TeamLevel;
type SortOption = "xp" | "members" | "projects";

const SHOW_FILTERS = [
  { value: "all", label: "All" },
  { value: "joined", label: "My Organizations" },
  { value: "open", label: "Open" },
  { value: "popular", label: "Popular" },
] as const;

const LEVEL_FILTERS: LevelFilter[] = [
  "All",
  "Senior",
  "Pleno",
  "Junior",
  "Nova",
];

const SORT_OPTIONS = [
  { value: "xp", label: "Top XP" },
  { value: "members", label: "Members" },
  { value: "projects", label: "Projects" },
] as const;

export default function OrganizationsPage() {
  const organizations = useOrganizationsStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState<ShowFilter>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("xp");

  const joinedCount = useMemo(
    () => organizations.filter((org) => org.isMember).length,
    [organizations]
  );

  const totalProjects = useMemo(
    () => organizations.reduce((acc, org) => acc + org.projects, 0),
    [organizations]
  );

  const filteredOrganizations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return organizations
      .filter((org) => {
        const matchesSearch =
          !q ||
          org.name.toLowerCase().includes(q) ||
          org.slug.toLowerCase().includes(q) ||
          org.description.toLowerCase().includes(q) ||
          org.location.toLowerCase().includes(q) ||
          org.topics.some((topic) => topic.toLowerCase().includes(q));

        const matchesShow =
          showFilter === "all" ||
          (showFilter === "joined" && org.isMember) ||
          (showFilter === "open" && !org.isMember) ||
          (showFilter === "popular" && org.members >= 1000);

        const matchesLevel =
          levelFilter === "All" ||
          getTeamLevelFromXP(org.xp) === levelFilter;

        return matchesSearch && matchesShow && matchesLevel;
      })
      .sort((a, b) => {
        if (sortBy === "members") return b.members - a.members;
        if (sortBy === "projects") return b.projects - a.projects;
        return b.xp - a.xp;
      });
  }, [organizations, searchQuery, showFilter, levelFilter, sortBy]);

  const hasActiveFilters = Boolean(
    searchQuery || showFilter !== "all" || levelFilter !== "All"
  );

  const resetFilters = () => {
    setSearchQuery("");
    setShowFilter("all");
    setLevelFilter("All");
  };

  const handleJoinToggle = (orgId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const result = toggleOrganizationMembership(orgId);
    if (result) {
      toast(
        result.isMember
          ? `Joined ${result.name}.`
          : `Left ${result.name}.`
      );
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Collaboration"
        title="Organizations"
        description="Join engineering organizations, collaborate on open-source repositories, and climb organization tiers together."
      >
        <ButtonLink href="/organizations/new">
          <Octicon name="plus" className="h-4 w-4" />
          New organization
        </ButtonLink>
      </PageBanner>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <FilterBar>
          <SearchInput
            placeholder="Search organizations by name, @slug, topic, or location..."
            value={searchQuery}
            onChange={setSearchQuery}
          />

          <FilterDivider />

          <FilterGroup
            label="Show"
            options={SHOW_FILTERS}
            value={showFilter}
            onChange={setShowFilter}
          />

          <FilterGroup
            label="Level"
            options={LEVEL_FILTERS}
            value={levelFilter}
            onChange={setLevelFilter}
          />

          <FilterDivider className="hidden lg:block" />

          <FilterGroup
            label="Sort"
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={setSortBy}
          />

          <ClearFiltersButton
            visible={hasActiveFilters}
            onClick={resetFilters}
          />
        </FilterBar>

        <div className="flex flex-col gap-2 border-b border-border-muted pb-3 sm:flex-row sm:items-center sm:justify-between">
          <Heading variant="h3">
            {filteredOrganizations.length} Organization
            {filteredOrganizations.length !== 1 ? "s" : ""}
          </Heading>
          <span className="font-mono text-xs text-fg-muted tabular-nums">
            {joinedCount} joined · {totalProjects.toLocaleString("en-US")} projects
          </span>
        </div>

        {filteredOrganizations.length === 0 ? (
          <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
            <Octicon
              name="organization"
              className="mb-3 h-8 w-8 text-fg-subtle"
            />
            <p className="text-sm font-medium text-fg">
              No organizations match your filters.
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Try adjusting your search or create a new organization for your
              group.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {hasActiveFilters && (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
              <ButtonLink href="/organizations/new" size="sm">
                <Octicon name="plus" className="h-4 w-4" />
                New organization
              </ButtonLink>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOrganizations.map((org) => (
              <TeamCard
                key={org.id}
                id={org.id}
                name={org.name}
                slug={org.slug}
                description={org.description}
                avatar={org.avatar}
                coverImage={org.coverImage}
                members={org.members}
                projects={org.projects}
                xp={org.xp}
                location={org.location}
                website={org.website}
                topics={org.topics}
                isMember={org.isMember}
                isAdmin={org.isAdmin}
                onJoinToggle={(e) => handleJoinToggle(org.id, e)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
