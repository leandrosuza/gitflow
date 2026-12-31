"use client";

import { useMemo, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { TeamCard } from "@/components/feed/team-card";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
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
import {
  CreateTeamModal,
  type CreateTeamFormState,
} from "@/components/teams/create-team-modal";
import { getTeamLevelFromXP, type TeamLevel } from "@/lib/levels";
import { TEAMS_DATA, type TeamDetail } from "@/lib/teams";
import { OWN_PROFILE } from "@/lib/developers";

type ShowFilter = "all" | "joined" | "open" | "popular";
type LevelFilter = "All" | TeamLevel;
type SortOption = "xp" | "members" | "projects";

const SHOW_FILTERS = [
  { value: "all", label: "All" },
  { value: "joined", label: "My Teams" },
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

export default function TeamsPage() {
  const [teams, setTeams] = useState<TeamDetail[]>(TEAMS_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState<ShowFilter>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("xp");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeam, setNewTeam] = useState<CreateTeamFormState>({
    name: "",
    slug: "",
    description: "",
    location: "",
    website: "",
  });

  const joinedCount = useMemo(
    () => teams.filter((team) => team.isMember).length,
    [teams]
  );

  const totalProjects = useMemo(
    () => teams.reduce((acc, team) => acc + team.projects, 0),
    [teams]
  );

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return teams
      .filter((team) => {
        const matchesSearch =
          !q ||
          team.name.toLowerCase().includes(q) ||
          team.slug.toLowerCase().includes(q) ||
          team.description.toLowerCase().includes(q) ||
          team.location.toLowerCase().includes(q) ||
          team.topics.some((topic) => topic.toLowerCase().includes(q));

        const matchesShow =
          showFilter === "all" ||
          (showFilter === "joined" && team.isMember) ||
          (showFilter === "open" && !team.isMember) ||
          (showFilter === "popular" && team.members >= 1000);

        const matchesLevel =
          levelFilter === "All" ||
          getTeamLevelFromXP(team.xp) === levelFilter;

        return matchesSearch && matchesShow && matchesLevel;
      })
      .sort((a, b) => {
        if (sortBy === "members") return b.members - a.members;
        if (sortBy === "projects") return b.projects - a.projects;
        return b.xp - a.xp;
      });
  }, [teams, searchQuery, showFilter, levelFilter, sortBy]);

  const hasActiveFilters = Boolean(
    searchQuery || showFilter !== "all" || levelFilter !== "All"
  );

  const resetFilters = () => {
    setSearchQuery("");
    setShowFilter("all");
    setLevelFilter("All");
  };

  const handleJoinToggle = (teamId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const target = teams.find((t) => t.id === teamId);
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? {
              ...team,
              isMember: !team.isMember,
              members: team.isMember
                ? Math.max(0, team.members - 1)
                : team.members + 1,
            }
          : team
      )
    );

    if (target) {
      toast(
        target.isMember ? `Left ${target.name}.` : `Joined ${target.name}.`
      );
    }
  };

  const handleCreateTeam = () => {
    const cleanName = newTeam.name.trim();
    const cleanSlug = newTeam.slug.trim();
    if (!cleanName || !cleanSlug) return;

    const cleanDesc =
      newTeam.description.trim() ||
      "Collaborative engineering team building shared open-source tooling.";

    const created: TeamDetail = {
      id: `team-${Date.now()}`,
      name: cleanName,
      slug: cleanSlug,
      description: cleanDesc,
      mission: cleanDesc,
      avatar: "",
      coverImage: "",
      location: newTeam.location.trim() || "Remote",
      website: newTeam.website.trim() || undefined,
      createdAt: "Just now",
      members: 1,
      projects: 0,
      xp: 0,
      isMember: true,
      isAdmin: true,
      topics: ["TypeScript", "Open Source"],
      teamMembers: [
        {
          id: OWN_PROFILE.id,
          name: OWN_PROFILE.name,
          username: OWN_PROFILE.username,
          avatar: OWN_PROFILE.avatar,
          role: "Lead",
          joinedAt: "Today",
        },
      ],
      teamProjects: [],
      activities: [
        {
          id: "1",
          type: "member",
          user: OWN_PROFILE.username,
          action: "created team",
          target: cleanName,
          timestamp: "Just now",
        },
      ],
    };

    setTeams((prev) => [created, ...prev]);
    setNewTeam({
      name: "",
      slug: "",
      description: "",
      location: "",
      website: "",
    });
    setShowCreateModal(false);
    toast(`Team "${cleanName}" created.`);
  };

  return (
    <div>
      <PageBanner
        eyebrow="Collaboration"
        title="Teams"
        description="Join engineering teams, collaborate on open-source repositories, and climb organization tiers together."
      >
        <Button onClick={() => setShowCreateModal(true)}>
          <Octicon name="plus" className="h-4 w-4" />
          Create Team
        </Button>
      </PageBanner>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <FilterBar>
          <SearchInput
            placeholder="Search teams by name, @slug, topic, or location..."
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
            {filteredTeams.length} Team{filteredTeams.length !== 1 ? "s" : ""}
          </Heading>
          <span className="font-mono text-xs text-fg-muted tabular-nums">
            {joinedCount} joined · {totalProjects.toLocaleString("en-US")} projects
          </span>
        </div>

        {filteredTeams.length === 0 ? (
          <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
            <Octicon
              name="organization"
              className="mb-3 h-8 w-8 text-fg-subtle"
            />
            <p className="text-sm font-medium text-fg">
              No teams match your filters.
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Try adjusting your search or create a new team for your group.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {hasActiveFilters && (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
              <Button size="sm" onClick={() => setShowCreateModal(true)}>
                <Octicon name="plus" className="h-4 w-4" />
                Create Team
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team) => (
              <TeamCard
                key={team.id}
                id={team.id}
                name={team.name}
                slug={team.slug}
                description={team.description}
                avatar={team.avatar}
                coverImage={team.coverImage}
                members={team.members}
                projects={team.projects}
                xp={team.xp}
                location={team.location}
                website={team.website}
                topics={team.topics}
                isMember={team.isMember}
                isAdmin={team.isAdmin}
                onJoinToggle={(e) => handleJoinToggle(team.id, e)}
              />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateTeamModal
          form={newTeam}
          setForm={setNewTeam}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateTeam}
        />
      )}
    </div>
  );
}
