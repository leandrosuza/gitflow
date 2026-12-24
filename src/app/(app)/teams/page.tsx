"use client";

import { useCallback, useRef, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { TeamCard } from "@/components/feed/team-card";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/text";
import {
  CreateTeamModal,
  type CreateTeamFormState,
} from "@/components/teams/create-team-modal";
import {
  getTeamLevelFromXP,
  TEAM_LEVEL_ORDER,
  TEAM_LEVEL_TONES,
  type TeamLevel,
} from "@/lib/levels";
import { TEAMS_DATA } from "@/lib/teams";

interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  members: number;
  projects: number;
  xp: number;
  location?: string;
  website?: string;
  isMember: boolean;
}

const INITIAL_TEAMS: Team[] = TEAMS_DATA.map((team) => ({
  id: team.id,
  name: team.name,
  slug: team.slug,
  description: team.description,
  avatar: team.avatar,
  coverImage: team.coverImage,
  members: team.members,
  projects: team.projects,
  xp: team.xp,
  location: team.location,
  website: team.website,
  isMember: team.isMember,
}));

const DISPLAY_LEVEL_ORDER: TeamLevel[] = [...TEAM_LEVEL_ORDER].reverse();
const CAROUSEL_ITEM = "w-[82vw] sm:w-[46vw] lg:w-[calc(31%-0.5rem)] min-h-[380px]";

const SectionDivider = () => (
  <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
);

type MemberFilter = "all" | "joined" | "open";
type TeamLevelFilter = "All" | TeamLevel;

const MEMBER_FILTERS = [
  { value: "all", label: "All" },
  { value: "joined", label: "Joined" },
  { value: "open", label: "Open" },
] as const;

const LEVEL_FILTERS = ["All", ...DISPLAY_LEVEL_ORDER] as const;

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const batchRef = useRef(1);
  const [hasMore, setHasMore] = useState(true);
  const MAX_BATCHES = 4;

  const handleLoadMore = useCallback(() => {
    batchRef.current += 1;
    const nextBatch = batchRef.current;
    if (nextBatch >= MAX_BATCHES) setHasMore(false);
    setTeams((curr) => [
      ...curr,
      ...INITIAL_TEAMS.map((t, idx) => ({
        ...t,
        id: `${t.id}-batch-${nextBatch}-${idx}`,
        slug: t.slug,
      })),
    ]);
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("all");
  const [levelFilter, setLevelFilter] = useState<TeamLevelFilter>("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeam, setNewTeam] = useState<CreateTeamFormState>({
    name: "",
    slug: "",
    description: "",
    location: "",
    website: "",
  });

  const query = searchQuery.trim().toLowerCase();

  const filteredTeams = teams.filter((team) => {
    if (memberFilter === "joined" && !team.isMember) return false;
    if (memberFilter === "open" && team.isMember) return false;
    if (levelFilter !== "All" && getTeamLevelFromXP(team.xp) !== levelFilter) {
      return false;
    }
    if (!query) return true;
    return (
      team.name.toLowerCase().includes(query) ||
      team.slug.toLowerCase().includes(query) ||
      team.description.toLowerCase().includes(query) ||
      team.location?.toLowerCase().includes(query)
    );
  });

  const handleCreateTeam = () => {
    if (!newTeam.name || !newTeam.slug) return;

    const team: Team = {
      id: `team-${Date.now()}`,
      name: newTeam.name,
      slug: newTeam.slug,
      description: newTeam.description,
      members: 1,
      projects: 0,
      xp: 0,
      location: newTeam.location || undefined,
      website: newTeam.website || undefined,
      isMember: true,
    };

    setTeams([team, ...teams]);
    setNewTeam({ name: "", slug: "", description: "", location: "", website: "" });
    setShowCreateModal(false);
  };

  const handleJoinToggle = (teamId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId ? { ...team, isMember: !team.isMember } : team
      )
    );
  };

  return (
    <div>
      <PageBanner
        eyebrow="Collaboration"
        title="Teams"
        description="Discover and join teams, collaborate on projects, and build together with the GitFlow community."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Search + filters + create */}
        <FilterBar>
          <SearchInput
            placeholder="Search teams..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="sm:max-w-sm"
          />
          <FilterGroup
            label="Show"
            options={MEMBER_FILTERS}
            value={memberFilter}
            onChange={setMemberFilter}
          />
          <FilterDivider />
          <FilterGroup
            label="Level"
            options={LEVEL_FILTERS}
            value={levelFilter}
            onChange={setLevelFilter}
          />
          <Button
            size="sm"
            onClick={() => setShowCreateModal(true)}
            className="ml-auto"
          >
            <Octicon name="plus" className="h-4 w-4" />
            Create Team
          </Button>
        </FilterBar>

        {/* Stats */}
        <div className="flex items-center gap-6 text-xs text-fg-muted">
          <span className="font-semibold text-fg">{teams.length} teams</span>
          <span>·</span>
          <span>{teams.filter((t) => t.isMember).length} joined</span>
        </div>

        {/* Create Team Modal */}
        {showCreateModal && (
          <CreateTeamModal
            form={newTeam}
            setForm={setNewTeam}
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateTeam}
          />
        )}

        {/* Teams by Category Carousels or Filtered Grid */}
        {filteredTeams.length === 0 ? (
          <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
            <p className="text-sm font-medium text-fg">
              No teams match your search.
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Try a different search term or create a new team.
            </p>
            {(searchQuery || levelFilter !== "All" || memberFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setLevelFilter("All");
                  setMemberFilter("all");
                }}
                className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : levelFilter === "All" ? (
          <div className="space-y-12">
            {DISPLAY_LEVEL_ORDER.map((level) => {
              const levelTeams = filteredTeams.filter(
                (team) => getTeamLevelFromXP(team.xp) === level
              );
              if (levelTeams.length === 0) return null;

              return { level, levelTeams };
            })
              .filter((section): section is { level: TeamLevel; levelTeams: Team[] } => section !== null)
              .map(({ level, levelTeams }, index) => (
                <div key={level} className="space-y-12">
                  {index > 0 && <SectionDivider />}
                  <section className="space-y-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <Heading variant="h3">{level}</Heading>
                        <Badge
                          tone={TEAM_LEVEL_TONES[level]}
                          className="text-[11px] tabular-nums shrink-0"
                        >
                          {levelTeams.length}
                        </Badge>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLevelFilter(level)}
                        className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View all
                      </button>
                    </div>
                    <Carousel gap="gap-6">
                      {levelTeams.map((team) => (
                        <CarouselItem
                          key={team.id}
                          minWidth="min-w-0"
                          className={CAROUSEL_ITEM}
                        >
                          <TeamCard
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
                            isMember={team.isMember}
                            onJoinToggle={(e) => handleJoinToggle(team.id, e)}
                            className="w-full h-full"
                          />
                        </CarouselItem>
                      ))}
                    </Carousel>
                  </section>
                </div>
              ))}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Heading variant="h3">{levelFilter}</Heading>
                <Badge
                  tone={TEAM_LEVEL_TONES[levelFilter]}
                  className="text-[11px] tabular-nums shrink-0"
                >
                  {filteredTeams.length}
                </Badge>
              </div>
              <button
                type="button"
                onClick={() => setLevelFilter("All")}
                className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All categories
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredTeams.map((team) => (
                <div key={team.id} className="h-full">
                  <TeamCard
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
                    isMember={team.isMember}
                    onJoinToggle={(e) => handleJoinToggle(team.id, e)}
                  />
                </div>
              ))}
            </div>

            {filteredTeams.length > 0 && (
              <InfiniteScrollSentinel
                onLoadMore={handleLoadMore}
                hasMore={hasMore}
                totalLoaded={filteredTeams.length}
                itemLabel="teams"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
