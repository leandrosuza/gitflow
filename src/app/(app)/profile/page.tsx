"use client";

import { useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

type ProfileTab = "about" | "posts" | "experience" | "projects" | "activity";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<ProfileTab>("about");
  const [activeFilter, setActiveFilter] = useState<"all" | "media">("all");
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);

  const user = {
    name: "Alex Developer",
    username: "alexdev",
    headline: "Hey, Dev · Full-Stack Engineer building scalable systems",
    location: "San Francisco, CA",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&h=400&fit=crop",
    bio: "Full-Stack Engineer focused on scalable web architectures, TypeScript, React 19, and distributed systems. Passionate about open source, developer experience, and performance.",
    followers: 1234,
    connections: 892,
    repositories: 64,
    xp: 18420,
    openToWork: true,
    workMode: "Remote",
    workLocation: "United States",
    skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker", "GraphQL"],
    experience: [
      {
        company: "GitFlow Labs",
        role: "Senior Full-Stack Engineer",
        period: "2022 - Present",
        description: "Leading frontend architecture and high-availability Node.js services for developer collaboration tools.",
      },
      {
        company: "CloudScale Tech",
        role: "Full-Stack Developer",
        period: "2019 - 2022",
        description: "Built React dashboards, REST/GraphQL APIs, and automated CI/CD pipelines.",
      },
    ],
    projects: [
      {
        id: "1",
        name: "gitflow-ui",
        description: "Dark-first UI component library inspired by Primer with full TypeScript support.",
        stars: 1480,
        forks: 215,
        language: "TypeScript",
      },
      {
        id: "2",
        name: "edge-cache-kit",
        description: "Lightweight middleware for distributed caching and real-time invalidation in Next.js apps.",
        stars: 924,
        forks: 118,
        language: "TypeScript",
      },
      {
        id: "3",
        name: "dev-metrics-cli",
        description: "CLI tool for visualizing commit metrics, pull requests, and test coverage in the terminal.",
        stars: 612,
        forks: 74,
        language: "Go",
      },
    ],
    activity: [
      {
        type: "commit" as const,
        message: "feat: add streaming server actions support to core",
        repo: "gitflow-ui",
        time: "2 hours ago",
      },
      {
        type: "pr" as const,
        message: "Opened PR #128: Optimize hydration and dynamic route caching",
        repo: "edge-cache-kit",
        time: "5 hours ago",
      },
      {
        type: "star" as const,
        message: "Starred next.js",
        repo: "vercel/next.js",
        time: "1 day ago",
      },
      {
        type: "fork" as const,
        message: "Forked tailwindcss",
        repo: "tailwindlabs/tailwindcss",
        time: "2 days ago",
      },
    ],
  };

  const posts = [
    {
      id: "1",
      author: "Alex Developer",
      authorAvatar: user.avatar,
      timestamp: "2h",
      content: "Just shipped a new architecture for React 19! 🚀 Focused on server actions and TypeScript. Check out the link in the comments.",
      media: {
        type: "carousel",
        current: 1,
        total: 3,
        image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=500&fit=crop",
      },
      likes: 142,
      comments: 23,
      shares: 8,
      impressions: "4.2K",
    },
    {
      id: "2",
      author: "Alex Developer",
      authorAvatar: user.avatar,
      timestamp: "1d",
      content: "Quick tip: only use `useMemo` when the computation is truly expensive. Premature optimization is the root of all evil! 💡",
      media: null,
      likes: 89,
      comments: 12,
      shares: 3,
      impressions: "1.8K",
    },
  ];

  const suggestedConnections = [
    {
      id: "1",
      name: "Sarah Chen",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      headline: "Senior Frontend Engineer at Meta",
      degree: "2nd",
    },
    {
      id: "2",
      name: "Marcus Johnson",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      headline: "Tech Lead @ Stripe",
      degree: "3rd",
    },
    {
      id: "3",
      name: "Elena Rodriguez",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      headline: "DevOps Engineer at AWS",
      degree: "1st",
    },
  ];

  const suggestedPages = [
    {
      id: "1",
      name: "React Developers",
      followers: "2.1M",
      avatar: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100&h=100&fit=crop",
    },
    {
      id: "2",
      name: "TypeScript",
      followers: "1.8M",
      avatar: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&h=100&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-bg">
      {/* Main Container */}
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Main Column (~70%) */}
          <div className="space-y-6">
            {/* Profile Header Card */}
            <div className="bg-panel rounded-lg border border-border-muted overflow-hidden">
              {/* Banner with geometric detail */}
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted">
                <img src={user.coverImage} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
                <button
                  type="button"
                  className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-panel/90 backdrop-blur-sm rounded-md text-sm font-medium text-fg hover:bg-panel-hover transition-colors border border-border-muted cursor-pointer"
                >
                  <Octicon name="pencil" className="h-4 w-4" />
                </button>
              </div>

              {/* Content */}
              <div className="px-6 pb-6 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  {/* Avatar */}
                  <div className="relative z-10 shrink-0 self-start -mt-16 sm:-mt-20">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel object-cover shadow-lg bg-panel"
                    />
                    <div className="absolute bottom-1 right-1 p-1.5 bg-panel rounded-full shadow-md cursor-pointer hover:bg-panel-hover border border-border-muted">
                      <Octicon name="link" className="h-4 w-4 text-fg-muted" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h1 className="text-xl sm:text-2xl font-bold text-fg">{user.name}</h1>
                          <Badge tone="accent" className="text-xs">VERIFIED</Badge>
                        </div>
                        <p className="text-sm text-fg-muted mt-1">{user.headline}</p>
                        <p className="text-xs text-fg-muted mt-1">
                          {user.location} · <Link href="#" className="text-accent hover:underline">Contact info</Link>
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-fg font-semibold tabular-nums">{user.followers.toLocaleString("en-US")} followers</span>
                          <span className="text-fg font-semibold tabular-nums">{user.connections.toLocaleString("en-US")} connections</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Octicon name="kebabHorizontal" className="h-5 w-5 text-fg-muted cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border-muted">
                  <Button variant="primary" className="h-9 px-4 text-sm font-medium rounded-md">
                    <Octicon name="pencil" className="h-4 w-4 mr-2" />
                    Edit profile
                  </Button>
                  <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                    Add section
                  </Button>
                  <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                    Add custom button
                  </Button>
                  <button type="button" className="p-2 hover:bg-panel-hover rounded-md text-fg-muted cursor-pointer">
                    <Octicon name="kebabHorizontal" className="h-5 w-5" />
                  </button>
                </div>

                {/* Open to Work Callout */}
                {user.openToWork && (
                  <div className="mt-4 p-4 rounded-lg bg-accent-subtle border border-accent-border">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-fg">Open to work</p>
                        <p className="text-xs text-fg-muted mt-1">Recruiters only · {user.workMode} · {user.workLocation}</p>
                        <Link href="#" className="text-xs text-accent hover:underline mt-1 inline-block">View details</Link>
                      </div>
                      <button type="button" className="p-1 hover:bg-accent-subtle rounded cursor-pointer">
                        <Octicon name="pencil" className="h-4 w-4 text-fg-muted" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Analytics Card */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-fg">Analytics</h3>
                <span className="text-xs text-fg-muted flex items-center gap-1">
                  <Octicon name="eye" className="h-3 w-3" />
                  Private to you
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-fg tabular-nums">142</p>
                  <p className="text-xs text-fg-muted">Profile views</p>
                  <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-fg tabular-nums">89</p>
                  <p className="text-xs text-fg-muted">Search appearances</p>
                  <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-fg tabular-nums">23</p>
                  <p className="text-xs text-fg-muted">Posts</p>
                  <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                </div>
              </div>
              <Link href="#" className="block text-center text-xs text-accent hover:underline mt-4">
                Show all →
              </Link>
            </div>

            {/* Tabbed Profile Section */}
            <div>
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {[
                  { id: "about" as const, label: "About" },
                  { id: "posts" as const, label: "Posts" },
                  { id: "experience" as const, label: "Experience" },
                  { id: "projects" as const, label: "Projects" },
                  { id: "activity" as const, label: "Activity" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-b-2",
                      activeTab === tab.id
                        ? "text-accent border-accent"
                        : "text-fg-muted border-transparent hover:text-fg hover:border-border"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === "about" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-3">About</h2>
                      <p className="text-sm text-fg-muted leading-relaxed">{user.bio}</p>
                    </div>

                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-3">Skills</h2>
                      <div className="flex flex-wrap gap-2">
                        {user.skills.map((skill) => (
                          <Badge key={skill} tone="default" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-4">Statistics</h2>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {user.repositories}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Repositories</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {user.followers.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Followers</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {user.connections.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Connections</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {user.xp.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Total XP</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "posts" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-lg border border-border-muted p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveFilter("all")}
                          className={cn(
                            "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer",
                            activeFilter === "all"
                              ? "bg-accent-emphasis text-white"
                              : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                          )}
                        >
                          All posts
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveFilter("media")}
                          className={cn(
                            "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer",
                            activeFilter === "media"
                              ? "bg-accent-emphasis text-white"
                              : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                          )}
                        >
                          Media
                        </button>
                      </div>
                      <Button variant="primary" size="sm" className="rounded-md">
                        <Octicon name="plus" className="h-4 w-4 mr-1.5" />
                        Create post
                      </Button>
                    </div>

                    {posts
                      .filter((post) => (activeFilter === "media" ? Boolean(post.media) : true))
                      .map((post) => {
                        const isLiked = likedPostIds.includes(post.id);
                        const displayLikes = post.likes + (isLiked ? 1 : 0);

                        return (
                          <div
                            key={post.id}
                            className="bg-panel rounded-lg border border-border-muted p-4"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={post.authorAvatar}
                                alt={post.author}
                                className="h-11 w-11 rounded-full border border-border-muted object-cover"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-semibold text-fg">{post.author}</p>
                                  <span className="text-xs text-fg-muted">· {post.timestamp}</span>
                                </div>
                                <p className="text-sm text-fg-muted mt-1 leading-relaxed">
                                  {post.content}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="p-1.5 hover:bg-panel-hover rounded-md text-fg-muted cursor-pointer"
                              >
                                <Octicon name="kebabHorizontal" className="h-4 w-4" />
                              </button>
                            </div>

                            {post.media && (
                              <div className="mt-4 relative">
                                <div className="relative h-64 rounded-lg overflow-hidden border border-border-muted">
                                  <img
                                    src={post.media.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-canvas-inset/85 border border-border-muted rounded-full text-xs text-fg">
                                    {post.media.current} / {post.media.total}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border-muted cursor-pointer"
                                >
                                  <Octicon name="chevronLeft" className="h-4 w-4 text-fg" />
                                </button>
                                <button
                                  type="button"
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border-muted cursor-pointer"
                                >
                                  <Octicon name="chevronRight" className="h-4 w-4 text-fg" />
                                </button>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-border-muted">
                              <button
                                type="button"
                                onClick={() =>
                                  setLikedPostIds((prev) =>
                                    prev.includes(post.id)
                                      ? prev.filter((id) => id !== post.id)
                                      : [...prev, post.id]
                                  )
                                }
                                className={cn(
                                  "flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer",
                                  isLiked ? "text-accent" : "text-fg-muted hover:text-accent"
                                )}
                              >
                                <Octicon name="thumbsup" className="h-4 w-4" />
                                Like
                              </button>
                              <button
                                type="button"
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="comment" className="h-4 w-4" />
                                Comment
                              </button>
                              <button
                                type="button"
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="reply" className="h-4 w-4" />
                                Share
                              </button>
                              <button
                                type="button"
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="send" className="h-4 w-4" />
                                Send
                              </button>
                            </div>

                            <div className="flex items-center justify-between mt-3 text-xs text-fg-muted">
                              <span>
                                <span className="font-semibold text-fg tabular-nums">
                                  {displayLikes}
                                </span>{" "}
                                likes ·{" "}
                                <span className="font-semibold text-fg tabular-nums">
                                  {post.comments}
                                </span>{" "}
                                comments
                              </span>
                              <Link href="#" className="text-fg-muted hover:text-accent">
                                {post.impressions} impressions
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                {activeTab === "experience" && (
                  <div className="space-y-4">
                    {user.experience.map((exp, index) => (
                      <div
                        key={index}
                        className="bg-panel rounded-lg border border-border-muted p-5"
                      >
                        <div className="flex items-start gap-4">
                          <div className="shrink-0 w-11 h-11 rounded-lg bg-accent-emphasis flex items-center justify-center">
                            <Octicon name="briefcase" className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-semibold text-fg">{exp.role}</h3>
                            <p className="text-sm text-accent font-medium">{exp.company}</p>
                            <p className="text-xs text-fg-muted mt-0.5">{exp.period}</p>
                            <p className="text-sm text-fg-muted mt-3 leading-relaxed">
                              {exp.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "projects" && (
                  <div className="space-y-4">
                    {user.projects.map((project) => (
                      <Link
                        key={project.id}
                        href={`/projects/${project.id}`}
                        className="block bg-panel rounded-lg border border-border-muted p-5 hover:border-border-emphasis transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-semibold text-fg truncate">
                              {project.name}
                            </h3>
                            <p className="text-sm text-fg-muted mt-1 line-clamp-2">
                              {project.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-fg-muted">
                              <span className="flex items-center gap-1 tabular-nums">
                                <Octicon name="star" className="h-4 w-4" />
                                {project.stars.toLocaleString("en-US")}
                              </span>
                              <span className="flex items-center gap-1 tabular-nums">
                                <Octicon name="repoForked" className="h-4 w-4" />
                                {project.forks.toLocaleString("en-US")}
                              </span>
                              <Badge tone="accent" className="text-xs">
                                {project.language}
                              </Badge>
                            </div>
                          </div>
                          <Octicon
                            name="arrowLeft"
                            className="h-5 w-5 text-fg-muted rotate-180 shrink-0"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="space-y-3">
                    {user.activity.map((item, index) => (
                      <div
                        key={index}
                        className="bg-panel rounded-lg border border-border-muted p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="shrink-0 mt-0.5">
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
                            <p className="text-sm text-fg">{item.message}</p>
                            <p className="text-xs text-fg-muted mt-1">
                              in {item.repo} · {item.time}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar (~30%) */}
          <div className="space-y-4">
            {/* Language Card */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Profile language</h3>
                <button type="button" className="p-1 hover:bg-panel-hover rounded text-fg-muted cursor-pointer">
                  <Octicon name="pencil" className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-fg-muted mt-2">English</p>
            </div>

            {/* Public Profile URL Card */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Public profile & URL</h3>
                <button type="button" className="p-1 hover:bg-panel-hover rounded text-fg-muted cursor-pointer">
                  <Octicon name="pencil" className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 p-2 rounded border border-border-muted bg-canvas-inset">
                <p className="text-xs text-fg-muted truncate">gitflow.dev/in/{user.username}</p>
              </div>
            </div>

            {/* People Also Viewed */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">People also viewed</h3>
              <div className="space-y-3">
                {suggestedConnections.slice(0, 2).map((person) => (
                  <div key={person.id} className="flex items-start gap-3">
                    <img src={person.avatar} alt="" className="h-12 w-12 rounded-full border border-border-muted object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">{person.name}</p>
                      <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                      <span className="text-xs text-fg-subtle">{person.degree}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* People You May Know */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">People you may know</h3>
              <div className="space-y-4">
                {suggestedConnections.map((person) => (
                  <div key={person.id} className="flex items-start gap-3">
                    <img src={person.avatar} alt="" className="h-12 w-12 rounded-full border border-border-muted object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">{person.name}</p>
                      <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                      <span className="text-xs text-fg-subtle">{person.degree}</span>
                      <Button variant="secondary" className="mt-2 h-8 px-3 text-xs font-medium rounded-md w-full">
                        <Octicon name="plus" className="h-3 w-3 mr-1" />
                        Connect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pages You May Like */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">Pages you may like</h3>
              <div className="space-y-3">
                {suggestedPages.map((page) => (
                  <div key={page.id} className="flex items-start gap-3">
                    <img src={page.avatar} alt="" className="h-12 w-12 rounded-lg border border-border-muted object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                      <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                      <Button variant="secondary" className="mt-2 h-8 px-3 text-xs font-medium rounded-md w-full">
                        Follow
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Promotional Banner */}
            <div className="bg-panel rounded-lg border border-border-muted overflow-hidden">
              <div className="relative h-48 bg-gradient-to-br from-accent-emphasis/25 via-done-emphasis/15 to-panel flex items-center justify-center">
                <div className="text-center px-4">
                  <Octicon name="briefcase" className="h-8 w-8 mx-auto mb-2 text-accent" />
                  <p className="text-sm font-semibold text-fg">Premium</p>
                  <p className="text-xs mt-1 text-fg-muted">Boost your profile today</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
