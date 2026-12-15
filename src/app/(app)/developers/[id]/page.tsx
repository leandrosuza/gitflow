"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Octicon } from "@/components/ui/octicon";
import Link from "next/link";

interface DeveloperProfilePageProps {
  params: {
    id: string;
  };
}

export default function DeveloperProfilePage({ params }: DeveloperProfilePageProps) {
  const [activeTab, setActiveTab] = useState<"about" | "experience" | "projects" | "activity">("about");
  const [isFollowing, setIsFollowing] = useState(false);

  const developer = {
    id: params.id,
    name: "Sarah Johnson",
    username: "sarahj",
    headline: "Senior Frontend Engineer | React Expert | Building beautiful UIs",
    location: "New York, NY",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&h=600&fit=crop",
    bio: "Senior frontend engineer with 7+ years of experience. I specialize in React, TypeScript, and building scalable design systems. Currently working on open source projects and mentoring junior developers.",
    followers: 5678,
    following: 234,
    repositories: 156,
    xp: 28450,
    level: "Senior",
    skills: ["React", "TypeScript", "Next.js", "CSS", "Tailwind", "Figma", "GraphQL", "Testing"],
    experience: [
      {
        company: "Big Tech Co",
        role: "Senior Frontend Engineer",
        period: "2020 - Present",
        description: "Leading frontend architecture for multiple products serving millions of users.",
      },
      {
        company: "Design Agency",
        role: "Frontend Developer",
        period: "2017 - 2020",
        description: "Built interactive web experiences for Fortune 500 clients.",
      },
    ],
    projects: [
      {
        id: "1",
        name: "design-system",
        description: "Comprehensive UI component library with React and TypeScript",
        stars: 2341,
        forks: 412,
        language: "TypeScript",
      },
      {
        id: "2",
        name: "react-animations",
        description: "Collection of smooth and performant React animations",
        stars: 1876,
        forks: 234,
        language: "TypeScript",
      },
      {
        id: "3",
        name: "css-utilities",
        description: "Utility-first CSS framework for rapid prototyping",
        stars: 987,
        forks: 123,
        language: "CSS",
      },
    ],
    activity: [
      {
        type: "commit",
        message: "Added new button component variants",
        repo: "design-system",
        time: "1 hour ago",
      },
      {
        type: "pr",
        message: "Opened PR #89: Improve performance",
        repo: "react-animations",
        time: "3 hours ago",
      },
      {
        type: "star",
        message: "Starred next.js",
        repo: "next.js",
        time: "6 hours ago",
      },
      {
        type: "fork",
        message: "Forked tailwindcss",
        repo: "tailwindcss",
        time: "1 day ago",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Back Button */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-4">
        <Link
          href="/developers"
          className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-accent transition-colors cursor-pointer"
        >
          <Octicon name="arrowLeft" className="h-4 w-4" />
          Back to Developers
        </Link>
      </div>

      {/* Cover Image - Full Width */}
      <div className="relative h-48 sm:h-64 lg:h-80 w-full overflow-hidden mt-4">
        <img
          src={developer.coverImage}
          alt="Cover"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
      </div>

      {/* Main Container */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Profile Header Card - Overlapping Cover */}
        <div className="relative -mt-16 sm:-mt-20 lg:-mt-24">
          <div className="bg-panel rounded-xl border border-border shadow-lg overflow-hidden">
            {/* Avatar and Basic Info */}
            <div className="px-6 py-6 sm:px-8 sm:py-8">
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <img
                    src={developer.avatar}
                    alt={developer.name}
                    className="h-24 w-24 sm:h-32 sm:w-32 rounded-2xl border-4 border-panel object-cover shadow-lg"
                  />
                </div>

                {/* Name and Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="min-w-0">
                      <h1 className="text-2xl sm:text-3xl font-bold text-fg truncate">
                        {developer.name}
                      </h1>
                      <Text variant="caption" className="text-fg-muted">
                        @{developer.username}
                      </Text>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant={isFollowing ? "secondary" : "primary"}
                        size="sm"
                        onClick={() => setIsFollowing(!isFollowing)}
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                      <Button variant="secondary" size="sm">
                        <Octicon name="mail" className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Headline */}
                  <Text variant="body" className="text-fg-muted mt-3 text-base leading-relaxed">
                    {developer.headline}
                  </Text>

                  {/* Location and Badges */}
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <div className="flex items-center gap-1.5 text-sm text-fg-muted">
                      <Octicon name="location" className="h-4 w-4" />
                      {developer.location}
                    </div>
                    <Badge tone="accent" className="text-xs">
                      {developer.level}
                    </Badge>
                    <Badge tone="default" className="text-xs">
                      {developer.xp.toLocaleString("en-US")} XP
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 mt-4 pt-4 border-t border-border-muted">
                    <span className="flex items-center gap-2 text-sm">
                      <Octicon name="people" className="h-4 w-4 text-fg-muted" />
                      <span className="font-semibold text-fg">{developer.followers.toLocaleString("en-US")}</span>
                      <span className="text-fg-muted">followers</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm">
                      <Octicon name="heart" className="h-4 w-4 text-fg-muted" />
                      <span className="font-semibold text-fg">{developer.following.toLocaleString("en-US")}</span>
                      <span className="text-fg-muted">following</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm">
                      <Octicon name="repo" className="h-4 w-4 text-fg-muted" />
                      <span className="font-semibold text-fg">{developer.repositories}</span>
                      <span className="text-fg-muted">repos</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills Section */}
            <div className="px-6 py-4 sm:px-8 border-t border-border-muted bg-panel-hover/30">
              <h3 className="text-sm font-semibold text-fg mb-3">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {developer.skills.map((skill) => (
                  <Badge key={skill} tone="default" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="mt-8">
          <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto">
            {[
              { id: "about" as const, label: "About" },
              { id: "experience" as const, label: "Experience" },
              { id: "projects" as const, label: "Projects" },
              { id: "activity" as const, label: "Activity" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? "text-accent border-accent"
                    : "text-fg-muted border-transparent hover:text-fg hover:border-border"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="py-6">
            {activeTab === "about" && (
              <div className="space-y-6">
                {/* About Card */}
                <div className="bg-panel rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-fg mb-4">About</h2>
                  <Text variant="body" className="text-fg-muted leading-relaxed">
                    {developer.bio}
                  </Text>
                </div>

                {/* Stats Grid */}
                <div className="bg-panel rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-fg mb-4">Statistics</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-lg bg-panel-hover">
                      <div className="text-2xl font-bold text-accent">{developer.repositories}</div>
                      <Text variant="caption" className="text-fg-muted">Repositories</Text>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-panel-hover">
                      <div className="text-2xl font-bold text-accent">{developer.followers.toLocaleString("en-US")}</div>
                      <Text variant="caption" className="text-fg-muted">Followers</Text>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-panel-hover">
                      <div className="text-2xl font-bold text-accent">{developer.following.toLocaleString("en-US")}</div>
                      <Text variant="caption" className="text-fg-muted">Following</Text>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-panel-hover">
                      <div className="text-2xl font-bold text-accent">{developer.xp.toLocaleString("en-US")}</div>
                      <Text variant="caption" className="text-fg-muted">Total XP</Text>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "experience" && (
              <div className="space-y-4">
                {developer.experience.map((exp, index) => (
                  <div key={index} className="bg-panel rounded-xl border border-border p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent-emphasis flex items-center justify-center">
                        <Octicon name="repo" className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-fg">{exp.role}</h3>
                        <Text variant="body" className="text-accent font-medium">
                          {exp.company}
                        </Text>
                        <Text variant="caption" className="text-fg-muted mt-1">
                          {exp.period}
                        </Text>
                        <Text variant="body" className="text-fg-muted mt-3 leading-relaxed">
                          {exp.description}
                        </Text>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-4">
                {developer.projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block bg-panel rounded-xl border border-border p-6 hover:border-border-emphasis transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-fg truncate">{project.name}</h3>
                        <Text variant="body" className="text-fg-muted mt-1 line-clamp-2">
                          {project.description}
                        </Text>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-fg-muted">
                          <span className="flex items-center gap-1">
                            <Octicon name="star" className="h-4 w-4" />
                            {project.stars.toLocaleString("en-US")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Octicon name="repoForked" className="h-4 w-4" />
                            {project.forks.toLocaleString("en-US")}
                          </span>
                          <Badge tone="accent" className="text-xs">
                            {project.language}
                          </Badge>
                        </div>
                      </div>
                      <Octicon name="arrowLeft" className="h-5 w-5 text-fg-muted rotate-180" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {activeTab === "activity" && (
              <div className="space-y-4">
                {developer.activity.map((item, index) => (
                  <div key={index} className="bg-panel rounded-xl border border-border p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {item.type === "commit" && (
                          <Octicon name="gitCommit" className="h-5 w-5 text-success-fg" />
                        )}
                        {item.type === "pr" && (
                          <Octicon name="gitPullRequest" className="h-5 w-5 text-accent" />
                        )}
                        {item.type === "star" && (
                          <Octicon name="star" className="h-5 w-5 text-attention" />
                        )}
                        {item.type === "fork" && (
                          <Octicon name="repoForked" className="h-5 w-5 text-fg-muted" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Text variant="body" className="text-fg">
                          {item.message}
                        </Text>
                        <Text variant="caption" className="text-fg-muted mt-1">
                          in {item.repo} · {item.time}
                        </Text>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
