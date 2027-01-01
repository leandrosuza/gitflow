"use client";

import { useEffect, useMemo, useState } from "react";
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
import { type TeamDetail } from "@/lib/teams";

type ShowFilter = "all" | "joined" | "open" | "popular";
type LevelFilter = "All" | TeamLevel;
type SortOption = "xp" | "members" | "projects";

interface DbOrganizationSummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  mission: string;
  avatar: string;
  coverImage: string;
  location: string;
  website?: string;
  createdAt: string;
  members: number;
  projects: number;
  xp: number;
  isMember: boolean;
  isAdmin: boolean;
  isGithubAdmin?: boolean;
  topics: string[];
  source?: "db";
}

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
  const [dbOrganizations, setDbOrganizations] = useState<TeamDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState<ShowFilter>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("xp");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetch("/api/organizations", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as {
          organizations?: DbOrganizationSummary[];
        };
      })
      .then((data) => {
        if (!active || !data || !Array.isArray(data.organizations)) return;
        const mapped: TeamDetail[] = data.organizations.map((org) => ({
          ...org,
          teamMembers: [],
          teamProjects: [],
          activities: [],
        }));
        setDbOrganizations(mapped);
      })
      .catch(() => {
        // Silently fail
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const organizations = useMemo(() => {
    return dbOrganizations;
  }, [dbOrganizations]);

  const joinedCount = useMemo(
    () => organizations.filter((org) => org.isMember).length,
    [organizations],
  );

  const totalProjects = useMemo(
    () => organizations.reduce((acc, org) => acc + org.projects, 0),
    [organizations],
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
    searchQuery || showFilter !== "all" || levelFilter !== "All",
  );

  const resetFilters = () => {
    setSearchQuery("");
    setShowFilter("all");
    setLevelFilter("All");
  };

  const handleJoinToggle = async (org: TeamDetail, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const nextJoin = !org.isMember;
    try {
      const response = await fetch(
        `/api/organizations/${encodeURIComponent(org.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: nextJoin ? "join" : "leave" }),
        },
      );
      if (response.ok) {
        const result = (await response.json()) as {
          isMember: boolean;
          membersCount: number;
        };
        setDbOrganizations((prev) =>
          prev.map((item) =>
            item.id === org.id
              ? {
                  ...item,
                  isMember: result.isMember,
                  members: result.membersCount,
                }
              : item,
          ),
        );
        toast(
          result.isMember ? `Joined ${org.name}.` : `Left ${org.name}.`,
        );
      } else {
        toast("Failed to update organization membership.");
      }
    } catch {
      toast("Failed to update organization membership.");
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Colaboração"
        title="Organizações"
        description="Sincronize suas organizações existentes do GitHub com o GitFlow, gerencie equipes e colabore em projetos de engenharia."
      >
        <ButtonLink href="/organizations/sync">
          <Octicon name="sync" className="h-4 w-4" />
          Sincronizar Organização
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
            {isLoading ? (
              "Loading..."
            ) : (
              <>
                {filteredOrganizations.length} Organization
                {filteredOrganizations.length !== 1 ? "s" : ""}
              </>
            )}
          </Heading>
          <span className="font-mono text-xs text-fg-muted tabular-nums">
            {isLoading ? (
              "Loading..."
            ) : (
              `${joinedCount} joined · ${totalProjects.toLocaleString("en-US")} projects`
            )}
          </span>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="flex h-[380px] flex-col overflow-hidden rounded-none border border-border bg-panel animate-pulse"
              >
                <div className="aspect-[16/7] bg-bg-muted" />
                <div className="flex-1 p-4 sm:p-5">
                  <div className="flex items-end justify-between gap-3 mb-4">
                    <div className="h-14 w-14 shrink-0 rounded-none border-2 border-border/50 bg-border-muted sm:h-16 sm:w-16" />
                    <div className="h-6 w-16 rounded-none bg-border-muted" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 w-3/4 rounded-none bg-border-muted" />
                    <div className="h-3 w-1/2 rounded-none bg-border-muted/70" />
                    <div className="h-3 w-full rounded-none bg-border-muted/70" />
                    <div className="h-3 w-2/3 rounded-none bg-border-muted/70" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-8 w-full rounded-none bg-border-muted" />
                    <div className="h-8 w-full rounded-none bg-border-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredOrganizations.length === 0 ? (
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
              <ButtonLink href="/organizations/sync" size="sm">
                <Octicon name="sync" className="h-4 w-4" />
                Sincronizar Organização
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
                onJoinToggle={(e) => void handleJoinToggle(org, e)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
