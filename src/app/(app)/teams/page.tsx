"use client";

import { useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TeamCard } from "@/components/feed/team-card";
import Link from "next/link";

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

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [searchQuery, setSearchQuery] = useState("");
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
        title="Teams"
        description="Discover and join teams, collaborate on projects, and build together with the GitFlow community."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Search + Create Button */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <Input
              type="text"
              placeholder="Search teams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-sm normal-case tracking-normal"
            />
          </div>

          <Button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2"
          >
            <Octicon name="plus" className="h-4 w-4" />
            Create Team
          </Button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 text-xs text-fg-muted">
          <span className="font-semibold text-fg">{teams.length} teams</span>
          <span>·</span>
          <span>{teams.filter((t) => t.isMember).length} joined</span>
        </div>

        {/* Create Team Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-xl border border-border bg-panel p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-fg">Create New Team</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-md hover:bg-panel-hover text-fg-muted hover:text-fg cursor-pointer"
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
                    className="w-full min-h-[80px] rounded-md border border-border bg-canvas px-3 py-2 text-sm text-fg placeholder:text-fg-muted focus:border-border-emphasis focus:outline-none focus:ring-1 focus:ring-border-emphasis resize-none"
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
          <div className="rounded-md border border-border-muted bg-panel p-10 text-center">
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
                className="mt-4 inline-flex h-9 items-center rounded-sm bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
