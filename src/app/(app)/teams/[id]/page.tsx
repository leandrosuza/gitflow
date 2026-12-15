"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { ProjectCard } from "@/components/feed/project-card";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface TeamMember {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  role: string;
  joinedAt: string;
}

interface TeamProject {
  id: string;
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  issues: number;
  pullRequests: number;
  coverImage?: string;
}

interface TeamActivity {
  id: string;
  type: "project" | "member" | "update";
  user: string;
  action: string;
  target: string;
  timestamp: string;
}

// Mock data - in a real app this would come from API
const TEAM_DATA = {
  id: "team-1",
  name: "React Architecture",
  slug: "react-architecture",
  description:
    "Building the future of React applications with modular architecture patterns and best practices. We focus on creating scalable, maintainable, and performant React applications.",
  avatar: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=200&h=200&fit=crop",
  coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
  location: "San Francisco, CA",
  website: "https://reactarchitecture.dev",
  createdAt: "January 2023",
  members: 1240,
  projects: 45,
  isMember: true,
};

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    role: "Lead",
    joinedAt: "Jan 2023",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    role: "Core Member",
    joinedAt: "Feb 2023",
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    role: "Core Member",
    joinedAt: "Mar 2023",
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    role: "Member",
    joinedAt: "Apr 2023",
  },
  {
    id: "5",
    name: "Anna Williams",
    username: "annawilliams",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    role: "Member",
    joinedAt: "May 2023",
  },
];

const TEAM_PROJECTS: TeamProject[] = [
  {
    id: "proj-1",
    name: "react-architecture",
    description:
      "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
    language: "TypeScript",
    stars: 1240,
    forks: 234,
    issues: 18,
    pullRequests: 7,
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
  },
  {
    id: "proj-2",
    name: "react-performance-toolkit",
    description:
      "Performance monitoring and optimization tools for React applications with real-time metrics.",
    language: "TypeScript",
    stars: 892,
    forks: 156,
    issues: 12,
    pullRequests: 5,
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
  },
  {
    id: "proj-3",
    name: "react-state-management",
    description:
      "Lightweight state management solution for React with hooks-based API and devtools integration.",
    language: "TypeScript",
    stars: 2341,
    forks: 412,
    issues: 24,
    pullRequests: 11,
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
  },
];

const TEAM_ACTIVITIES: TeamActivity[] = [
  {
    id: "1",
    type: "project",
    user: "sarahchen",
    action: "published",
    target: "react-performance-toolkit",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    type: "member",
    user: "davidkim",
    action: "joined",
    target: "the team",
    timestamp: "5 hours ago",
  },
  {
    id: "3",
    type: "update",
    user: "marcusj",
    action: "updated",
    target: "react-architecture",
    timestamp: "1 day ago",
  },
  {
    id: "4",
    type: "project",
    user: "elenarod",
    action: "created",
    target: "react-state-management",
    timestamp: "2 days ago",
  },
];

export default function TeamProfilePage() {
  const params = useParams<{ id: string }>();
  const teamBackPath = params?.id ? `/teams/${params.id}` : "/teams";
  const [activeTab, setActiveTab] = useState<"projects" | "members" | "activity">("projects");
  const [isMember, setIsMember] = useState(TEAM_DATA.isMember);

  const handleJoinToggle = () => {
    setIsMember(!isMember);
  };

  return (
    <div>
      {/* Cover Image - Full Width */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${TEAM_DATA.coverImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-panel/90 to-transparent" />
        {/* Back Button */}
        <div className="absolute top-4 left-4 z-20">
          <Link href="/teams">
            <Button variant="secondary" size="sm" className="bg-panel/80 backdrop-blur-sm border-border/50">
              <Octicon name="x" size={16} />
              Back to Teams
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header - Avatar and Name only */}
        <div className="flex flex-col md:flex-row gap-6 -mt-16 mb-8 relative z-10">
          {/* Avatar */}
          <div className="relative h-32 w-32 shrink-0 rounded-xl border-4 border-panel bg-panel overflow-hidden shadow-lg">
            <img
              src={TEAM_DATA.avatar}
              alt={TEAM_DATA.name}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Name only */}
          <div className="flex-1 min-w-0 flex items-center">
            <div>
              <h1 className="text-2xl font-bold text-fg mb-1">{TEAM_DATA.name}</h1>
              <Text variant="caption" className="text-fg-muted">
                @{TEAM_DATA.slug}
              </Text>
            </div>
          </div>
        </div>

        {/* Description, Meta and Button */}
        <div className="mb-8">
          <p className="text-sm text-fg-muted leading-relaxed max-w-2xl mb-4">
            {TEAM_DATA.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-4 text-xs text-fg-muted">
            {TEAM_DATA.location && (
              <span className="flex items-center gap-1.5">
                <Octicon name="location" className="h-3.5 w-3.5" />
                {TEAM_DATA.location}
              </span>
            )}
            {TEAM_DATA.website && (
              <span className="flex items-center gap-1.5">
                <Octicon name="link" className="h-3.5 w-3.5" />
                <a
                  href={TEAM_DATA.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {TEAM_DATA.website.replace(/^https?:\/\//, "")}
                </a>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Octicon name="calendar" className="h-3.5 w-3.5" />
              Created {TEAM_DATA.createdAt}
            </span>
          </div>

          <Button
            variant={isMember ? "secondary" : "primary"}
            onClick={handleJoinToggle}
          >
            {isMember ? "Leave Team" : "Join Team"}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="people" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Members</span>
            </div>
            <p className="text-2xl font-bold text-fg">{TEAM_DATA.members.toLocaleString("en-US")}</p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="repo" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Projects</span>
            </div>
            <p className="text-2xl font-bold text-fg">{TEAM_DATA.projects.toLocaleString("en-US")}</p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="star" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Total Stars</span>
            </div>
            <p className="text-2xl font-bold text-fg">
              {TEAM_PROJECTS.reduce((sum, p) => sum + p.stars, 0).toLocaleString("en-US")}
            </p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="repoForked" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Total Forks</span>
            </div>
            <p className="text-2xl font-bold text-fg">
              {TEAM_PROJECTS.reduce((sum, p) => sum + p.forks, 0).toLocaleString("en-US")}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border-muted mb-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab("projects")}
              className={cn(
                "pb-3 text-sm font-medium transition-colors cursor-pointer border-b-2",
                activeTab === "projects"
                  ? "border-accent text-accent"
                  : "border-transparent text-fg-muted hover:text-fg"
              )}
            >
              Projects
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={cn(
                "pb-3 text-sm font-medium transition-colors cursor-pointer border-b-2",
                activeTab === "members"
                  ? "border-accent text-accent"
                  : "border-transparent text-fg-muted hover:text-fg"
              )}
            >
              Members
            </button>
            <button
              onClick={() => setActiveTab("activity")}
              className={cn(
                "pb-3 text-sm font-medium transition-colors cursor-pointer border-b-2",
                activeTab === "activity"
                  ? "border-accent text-accent"
                  : "border-transparent text-fg-muted hover:text-fg"
              )}
            >
              Activity
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "projects" && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {TEAM_PROJECTS.map((project) => (
              <ProjectCard
                key={project.id}
                title={project.name}
                description={project.description}
                language={project.language}
                stars={project.stars}
                forks={project.forks}
                issues={project.issues}
                pullRequests={project.pullRequests}
                image={project.coverImage}
              />
            ))}
          </div>
        )}

        {activeTab === "members" && (
          <div className="space-y-3">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-4 p-4 rounded-lg border border-border-muted bg-panel hover:border-border-emphasis transition-colors"
              >
                <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden border border-border/50">
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-panel-hover">
                      <span className="text-lg font-bold text-fg">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-fg">{member.name}</h3>
                    <Badge tone="default" className="text-xs">
                      {member.role}
                    </Badge>
                  </div>
                  <Text variant="caption" className="text-fg-muted">
                    @{member.username} · Joined {member.joinedAt}
                  </Text>
                </div>
                <Link href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}>
                  <Button variant="secondary" size="sm">
                    View Profile
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}

        {activeTab === "activity" && (
          <div className="space-y-3">
            {TEAM_ACTIVITIES.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-4 p-4 rounded-lg border border-border-muted bg-panel"
              >
                <div className="h-8 w-8 shrink-0 rounded-full bg-accent/10 flex items-center justify-center">
                  <Octicon
                    name={
                      activity.type === "project"
                        ? "repo"
                        : activity.type === "member"
                        ? "person"
                        : "pencil"
                    }
                    className="h-4 w-4 text-accent"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-fg">
                    <span className="font-semibold">@{activity.user}</span>{" "}
                    {activity.action}{" "}
                    <span className="font-semibold">{activity.target}</span>
                  </p>
                  <Text variant="caption" className="text-fg-muted">
                    {activity.timestamp}
                  </Text>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
