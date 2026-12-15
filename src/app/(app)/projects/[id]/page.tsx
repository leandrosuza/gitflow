"use client";

import { useState, use } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { NAV_ITEMS } from "@/lib/nav";
import { usePathname } from "next/navigation";

interface ProjectContributor {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  contributions: number;
}

interface ProjectActivity {
  id: string;
  type: "commit" | "issue" | "pr" | "release";
  user: string;
  action: string;
  target: string;
  timestamp: string;
}

// Mock data - in a real app this would come from API
const PROJECT_DATA = {
  id: "proj-1",
  name: "react-architecture",
  owner: "React Architecture Team",
  description:
    "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens. This project demonstrates best practices for building scalable React applications.",
  language: "TypeScript",
  languageColor: "#3178c6",
  stars: 1240,
  forks: 234,
  issues: 18,
  pullRequests: 7,
  branch: "main",
  publishedAt: "2024-12-10",
  deploymentUrl: "https://react-architecture.vercel.app",
  coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
  isPrivate: false,
  license: "MIT",
  topics: ["react", "nextjs", "typescript", "architecture"],
};

const PROJECT_CONTRIBUTORS: ProjectContributor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    contributions: 142,
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    contributions: 89,
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    contributions: 67,
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    contributions: 45,
  },
];

const PROJECT_ACTIVITIES: ProjectActivity[] = [
  {
    id: "1",
    type: "commit",
    user: "sarahchen",
    action: "pushed",
    target: "3 commits to main",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    type: "pr",
    user: "marcusj",
    action: "opened",
    target: "PR #42: Add dark mode",
    timestamp: "5 hours ago",
  },
  {
    id: "3",
    type: "issue",
    user: "elenarod",
    action: "closed",
    target: "Issue #38: Fix memory leak",
    timestamp: "1 day ago",
  },
  {
    id: "4",
    type: "release",
    user: "davidkim",
    action: "published",
    target: "v2.1.0",
    timestamp: "2 days ago",
  },
];

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [isStarred, setIsStarred] = useState(false);
  const pathname = usePathname();

  const handleStarToggle = () => {
    setIsStarred(!isStarred);
  };

  const getActivityIcon = (type: ProjectActivity["type"]) => {
    switch (type) {
      case "commit":
        return "gitPullRequest";
      case "issue":
        return "issueOpened";
      case "pr":
        return "gitPullRequest";
      case "release":
        return "tag";
      default:
        return "circle";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar Lateral Fixa - Similar ao LinkedIn */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border-muted bg-panel p-4 fixed left-0 top-0 h-screen overflow-y-auto z-30">
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent/10 text-accent"
                    : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                )}
              >
                <Octicon
                  name={item.href === "/feed" ? "home" : 
                        item.href === "/projects" ? "repo" :
                        item.href === "/developers" ? "person" :
                        item.href === "/tasks" ? "checklist" :
                        "organization"}
                  className="h-5 w-5"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 pt-6 border-t border-border-muted">
          <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-fg-muted mb-3">
            Project Navigation
          </h3>
          <nav className="space-y-1">
            <Link
              href={`/projects/${id}`}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                pathname === `/projects/${id}`
                  ? "bg-accent/10 text-accent"
                  : "text-fg-muted hover:bg-panel-hover hover:text-fg"
              )}
            >
              <Octicon name="home" className="h-5 w-5" />
              Overview
            </Link>
            <Link
              href={`/projects/${id}/issues`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors"
            >
              <Octicon name="issueOpened" className="h-5 w-5" />
              Issues
            </Link>
            <Link
              href={`/projects/${id}/pull-requests`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors"
            >
              <Octicon name="gitPullRequest" className="h-5 w-5" />
              Pull Requests
            </Link>
            <Link
              href={`/projects/${id}/contributors`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors"
            >
              <Octicon name="people" className="h-5 w-5" />
              Contributors
            </Link>
            <Link
              href={`/projects/${id}/settings`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors"
            >
              <Octicon name="gear" className="h-5 w-5" />
              Settings
            </Link>
          </nav>
        </div>
      </aside>

      {/* Área de Conteúdo Principal */}
      <main className="flex-1 min-w-0 lg:ml-64">
        {/* Cover Image */}
        <div className="relative h-64 md:h-80 w-full overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${PROJECT_DATA.coverImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-panel/90 to-transparent" />
          {/* Back Button */}
          <div className="absolute top-4 left-4 z-20">
            <Link href="/projects">
              <Button variant="secondary" size="sm" className="bg-panel/80 backdrop-blur-sm border-border/50">
                <Octicon name="x" size={16} />
                Back to Projects
              </Button>
            </Link>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row gap-6 -mt-16 mb-8 relative z-10">
          {/* Avatar */}
          <div className="relative h-32 w-32 shrink-0 rounded-xl border-4 border-panel bg-panel overflow-hidden shadow-lg">
            <div className="h-full w-full flex items-center justify-center bg-accent/10">
              <Octicon name="repo" className="h-16 w-16 text-accent" />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-fg mb-1">{PROJECT_DATA.name}</h1>
                <p className="text-sm text-fg-muted mb-3">
                  {PROJECT_DATA.owner} · {PROJECT_DATA.branch}
                </p>
                <p className="text-sm text-fg-muted leading-relaxed max-w-2xl">
                  {PROJECT_DATA.description}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant={isStarred ? "secondary" : "primary"}
                  onClick={handleStarToggle}
                >
                  <Octicon name={isStarred ? "star" : "star"} size={16} />
                  {isStarred ? "Starred" : "Star"}
                </Button>
                <Button variant="secondary">
                  <Octicon name="repoForked" size={16} />
                  Fork
                </Button>
              </div>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-fg-muted">
              <span className="flex items-center gap-1.5">
                <Octicon name="repo" className="h-3.5 w-3.5" />
                {PROJECT_DATA.language}
              </span>
              <span className="flex items-center gap-1.5">
                <Octicon name="star" className="h-3.5 w-3.5" />
                {PROJECT_DATA.stars.toLocaleString()} stars
              </span>
              <span className="flex items-center gap-1.5">
                <Octicon name="repoForked" className="h-3.5 w-3.5" />
                {PROJECT_DATA.forks.toLocaleString()} forks
              </span>
              <span className="flex items-center gap-1.5">
                <Octicon name="issueOpened" className="h-3.5 w-3.5" />
                {PROJECT_DATA.issues} issues
              </span>
              <span className="flex items-center gap-1.5">
                <Octicon name="gitPullRequest" className="h-3.5 w-3.5" />
                {PROJECT_DATA.pullRequests} pull requests
              </span>
              <span className="flex items-center gap-1.5">
                <Octicon name="calendar" className="h-3.5 w-3.5" />
                Published {PROJECT_DATA.publishedAt}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="star" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Stars</span>
            </div>
            <p className="text-2xl font-bold text-fg">{PROJECT_DATA.stars.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="repoForked" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Forks</span>
            </div>
            <p className="text-2xl font-bold text-fg">{PROJECT_DATA.forks.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="issueOpened" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Issues</span>
            </div>
            <p className="text-2xl font-bold text-fg">{PROJECT_DATA.issues}</p>
          </div>
          <div className="rounded-lg border border-border-muted bg-panel p-4">
            <div className="flex items-center gap-2 text-fg-muted mb-1">
              <Octicon name="gitPullRequest" className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">Pull Requests</span>
            </div>
            <p className="text-2xl font-bold text-fg">{PROJECT_DATA.pullRequests}</p>
          </div>
        </div>

        {/* Topics */}
        <div className="rounded-lg border border-border-muted bg-panel p-6 mb-8">
          <h2 className="text-lg font-semibold text-fg mb-4">Topics</h2>
          <div className="flex flex-wrap gap-2">
            {PROJECT_DATA.topics.map((topic) => (
              <Badge key={topic} tone="default">
                {topic}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-lg font-semibold text-fg mb-4">About</h2>
              <p className="text-sm text-fg-muted leading-relaxed">
                {PROJECT_DATA.description}
              </p>
            </div>

            {/* Activity */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-lg font-semibold text-fg mb-4">Recent Activity</h2>
              <div className="space-y-4">
                {PROJECT_ACTIVITIES.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className="h-8 w-8 shrink-0 rounded-full bg-accent/10 flex items-center justify-center">
                      <Octicon name={getActivityIcon(activity.type)} className="h-4 w-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-fg">
                        <span className="font-semibold">@{activity.user}</span>{" "}
                        {activity.action}{" "}
                        <span className="font-semibold">{activity.target}</span>
                      </p>
                      <p className="text-xs text-fg-muted mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Deployment */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                Deployment
              </h2>
              <a
                href={PROJECT_DATA.deploymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-accent hover:underline truncate"
              >
                {PROJECT_DATA.deploymentUrl.replace(/^https?:\/\//, "")}
              </a>
            </div>

            {/* License */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                License
              </h2>
              <p className="text-sm text-fg">{PROJECT_DATA.license}</p>
            </div>

            {/* Contributors */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                Contributors
              </h2>
              <div className="space-y-3">
                {PROJECT_CONTRIBUTORS.map((contributor) => (
                  <div
                    key={contributor.id}
                    className="flex items-center gap-3"
                  >
                    <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden border border-border/50">
                      {contributor.avatar ? (
                        <img
                          src={contributor.avatar}
                          alt={contributor.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-panel-hover">
                          <span className="text-sm font-bold text-fg">
                            {contributor.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-fg">{contributor.name}</h3>
                      <p className="text-xs text-fg-muted">{contributor.contributions} contributions</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </main>
    </div>
  );
}
