"use client";

import { useCallback, useRef, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  FilterBar,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { TeamCard } from "@/components/feed/team-card";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";

interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  members: number;
  projects: number;
  location?: string;
  website?: string;
  isMember: boolean;
}

const INITIAL_TEAMS: Team[] = [
  {
    id: "team-1",
    name: "React Architecture",
    slug: "react-architecture",
    description:
      "Building the future of React applications with modular architecture patterns and best practices.",
    avatar: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    members: 1240,
    projects: 45,
    location: "San Francisco, CA",
    website: "https://reactarchitecture.dev",
    isMember: false,
  },
  {
    id: "team-2",
    name: "AI Toolkit Collective",
    slug: "ai-toolkit",
    description:
      "Open source community focused on building composable AI utilities for embeddings and evaluation pipelines.",
    avatar: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
    members: 892,
    projects: 23,
    location: "Remote",
    website: "https://aitoolkit.org",
    isMember: true,
  },
  {
    id: "team-3",
    name: "Design Systems Lab",
    slug: "design-systems",
    description:
      "Creating accessible component primitives and design tokens for modern web applications.",
    avatar: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&q=80",
    members: 2341,
    projects: 67,
    location: "Berlin, Germany",
    website: "https://designsystems.dev",
    isMember: false,
  },
  {
    id: "team-4",
    name: "Micropatterns Group",
    slug: "micropatterns",
    description:
      "Production-ready patterns for distributed systems, circuit breakers, and graceful shutdown.",
    avatar: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
    members: 1567,
    projects: 34,
    location: "London, UK",
    website: "https://micropatterns.io",
    isMember: false,
  },
  {
    id: "team-5",
    name: "Cloud Native Devs",
    slug: "cloud-native",
    description:
      "Kubernetes, Docker, and cloud infrastructure automation enthusiasts building scalable solutions.",
    avatar: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
    members: 3420,
    projects: 89,
    location: "Remote",
    website: "https://cloudnative.dev",
    isMember: true,
  },
  {
    id: "team-6",
    name: "Frontend Masters",
    slug: "frontend-masters",
    description:
      "Frontend developers sharing knowledge about React, Vue, Angular, and modern CSS frameworks.",
    avatar: "https://images.unsplash.com/photo-1634017839464-5c339bbe3c35?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1634017839464-5c339bbe3c35?w=800&q=80",
    members: 5678,
    projects: 156,
    location: "Remote",
    website: "https://frontendmasters.io",
    isMember: false,
  },
];

type MemberFilter = "all" | "joined" | "open";

const MEMBER_FILTERS = [
  { value: "all", label: "All" },
  { value: "joined", label: "Joined" },
  { value: "open", label: "Open" },
] as const;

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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeam, setNewTeam] = useState({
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-none border border-border bg-panel p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-fg">Create New Team</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-none hover:bg-panel-hover text-fg-muted hover:text-fg cursor-pointer"
                >
                  <Octicon name="x" className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-fg mb-1.5">
                    Team Name
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g., React Architecture"
                    value={newTeam.name}
                    onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg mb-1.5">
                    Slug
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g., react-architecture"
                    value={newTeam.slug}
                    onChange={(e) => setNewTeam({ ...newTeam, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                    className="h-10 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg mb-1.5">
                    Description
                  </label>
                  <textarea
                    placeholder="Describe your team's mission..."
                    value={newTeam.description}
                    onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                    className="w-full min-h-[80px] rounded-none border border-border bg-canvas px-3 py-2 text-sm text-fg placeholder:text-fg-muted focus:border-border-emphasis focus:outline-none focus:ring-1 focus:ring-border-emphasis resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg mb-1.5">
                    Location (optional)
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g., San Francisco, CA"
                    value={newTeam.location}
                    onChange={(e) => setNewTeam({ ...newTeam, location: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg mb-1.5">
                    Website (optional)
                  </label>
                  <Input
                    type="url"
                    placeholder="https://example.com"
                    value={newTeam.website}
                    onChange={(e) => setNewTeam({ ...newTeam, website: e.target.value })}
                    className="h-10 text-sm"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4">
                  <Button
                    variant="secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTeam}>
                    Create Team
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Teams Grid */}
        {filteredTeams.length === 0 ? (
          <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
            <p className="text-sm font-medium text-fg">
              No teams match your search.
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Try a different search term or create a new team.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team) => (
              <div key={team.id}>
                <TeamCard
                id={team.id}
                name={team.name}
                slug={team.slug}
                description={team.description}
                avatar={team.avatar}
                coverImage={team.coverImage}
                members={team.members}
                projects={team.projects}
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
