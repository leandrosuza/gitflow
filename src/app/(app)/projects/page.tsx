"use client";

import { useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ProjectCategory = "published" | "github";
type VisibilityFilter = "all" | "public" | "private";

interface PublishedProject {
  id: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  issues: number;
  pullRequests: number;
  branch: string;
  publishedAt: string;
  deploymentUrl: string;
}

interface GitHubRepo {
  id: string;
  owner: string;
  name: string;
  description: string;
  isPrivate: boolean;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  openIssues: number;
  openPullRequests: number;
  defaultBranch: string;
  license: string;
  updatedAt: string;
  publishedOnGitFlow: boolean;
}

const INITIAL_PUBLISHED: PublishedProject[] = [
  {
    id: "pub-1",
    owner: "dev",
    name: "react-architecture",
    description:
      "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 1240,
    forks: 234,
    issues: 18,
    pullRequests: 7,
    branch: "main",
    publishedAt: "Published 2d ago",
    deploymentUrl: "gitflow.dev/dev/react-architecture",
  },
  {
    id: "pub-2",
    owner: "dev",
    name: "ai-toolkit",
    description:
      "Composable utilities for embeddings, batch evaluation pipelines, and structured inference logging.",
    language: "Python",
    languageColor: "#3572a5",
    stars: 892,
    forks: 156,
    issues: 9,
    pullRequests: 4,
    branch: "main",
    publishedAt: "Published 5d ago",
    deploymentUrl: "gitflow.dev/dev/ai-toolkit",
  },
  {
    id: "pub-3",
    owner: "dev",
    name: "design-system",
    description:
      "Accessible component primitives built on Tailwind v4 tokens with zero-runtime CSS variables.",
    language: "CSS",
    languageColor: "#563d7c",
    stars: 2341,
    forks: 412,
    issues: 32,
    pullRequests: 11,
    branch: "release",
    publishedAt: "Published 1w ago",
    deploymentUrl: "gitflow.dev/dev/design-system",
  },
  {
    id: "pub-4",
    owner: "dev",
    name: "microservices-patterns",
    description:
      "Production-ready Go patterns for distributed tracing, circuit breakers, and graceful shutdown.",
    language: "Go",
    languageColor: "#00add8",
    stars: 1567,
    forks: 289,
    issues: 24,
    pullRequests: 9,
    branch: "main",
    publishedAt: "Published 2w ago",
    deploymentUrl: "gitflow.dev/dev/microservices-patterns",
  },
];

const INITIAL_GITHUB_REPOS: GitHubRepo[] = [
  {
    id: "gh-1",
    owner: "dev",
    name: "rust-cli-starter",
    description:
      "Cross-platform CLI scaffold using Clap, Tokio async runtime, and structured JSON output.",
    isPrivate: false,
    language: "Rust",
    languageColor: "#dea584",
    stars: 1410,
    forks: 173,
    openIssues: 14,
    openPullRequests: 6,
    defaultBranch: "main",
    license: "MIT",
    updatedAt: "Updated 2h ago",
    publishedOnGitFlow: false,
  },
  {
    id: "gh-2",
    owner: "dev",
    name: "edge-latency-profiler",
    description:
      "Lightweight telemetry probe measuring p95 regional latency and DNS/TLS handshake timing.",
    isPrivate: true,
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 318,
    forks: 42,
    openIssues: 5,
    openPullRequests: 2,
    defaultBranch: "main",
    license: "Apache-2.0",
    updatedAt: "Updated 5h ago",
    publishedOnGitFlow: false,
  },
  {
    id: "gh-3",
    owner: "dev",
    name: "graphql-federation",
    description:
      "Federated GraphQL supergraph gateway with schema composition checks and query caching.",
    isPrivate: false,
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 1125,
    forks: 204,
    openIssues: 19,
    openPullRequests: 8,
    defaultBranch: "main",
    license: "MIT",
    updatedAt: "Updated 1d ago",
    publishedOnGitFlow: false,
  },
  {
    id: "gh-4",
    owner: "dev",
    name: "k8s-zero-downtime",
    description:
      "Helm charts and progressive canary rollout manifests with automated readiness verification.",
    isPrivate: false,
    language: "Go",
    languageColor: "#00add8",
    stars: 642,
    forks: 87,
    openIssues: 7,
    openPullRequests: 3,
    defaultBranch: "main",
    license: "MIT",
    updatedAt: "Updated 3d ago",
    publishedOnGitFlow: false,
  },
  {
    id: "gh-5",
    owner: "dev",
    name: "internal-billing-ledger",
    description:
      "Idempotent invoice reconciliation worker and webhook signature verifier for Stripe events.",
    isPrivate: true,
    language: "Python",
    languageColor: "#3572a5",
    stars: 84,
    forks: 12,
    openIssues: 3,
    openPullRequests: 1,
    defaultBranch: "develop",
    license: "Proprietary",
    updatedAt: "Updated 4d ago",
    publishedOnGitFlow: false,
  },
  {
    id: "gh-6",
    owner: "dev",
    name: "react-architecture",
    description:
      "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
    isPrivate: false,
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 1240,
    forks: 234,
    openIssues: 18,
    openPullRequests: 7,
    defaultBranch: "main",
    license: "MIT",
    updatedAt: "Updated 2d ago",
    publishedOnGitFlow: true,
  },
];

export default function ProjectsPage() {
  const [activeCategory, setActiveCategory] =
    useState<ProjectCategory>("published");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>("all");
  const [publishedProjects, setPublishedProjects] =
    useState<PublishedProject[]>(INITIAL_PUBLISHED);
  const [githubRepos, setGithubRepos] =
    useState<GitHubRepo[]>(INITIAL_GITHUB_REPOS);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const query = searchQuery.trim().toLowerCase();

  const filteredPublished = publishedProjects.filter((project) => {
    if (!query) return true;
    return (
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.language.toLowerCase().includes(query)
    );
  });

  const filteredGithubRepos = githubRepos.filter((repo) => {
    const matchesQuery =
      !query ||
      repo.name.toLowerCase().includes(query) ||
      repo.description.toLowerCase().includes(query) ||
      repo.language.toLowerCase().includes(query);

    const matchesVisibility =
      visibilityFilter === "all" ||
      (visibilityFilter === "public" && !repo.isPrivate) ||
      (visibilityFilter === "private" && repo.isPrivate);

    return matchesQuery && matchesVisibility;
  });

  const handlePublishFromGitHub = (repo: GitHubRepo) => {
    if (repo.publishedOnGitFlow) return;

    setGithubRepos((prev) =>
      prev.map((item) =>
        item.id === repo.id ? { ...item, publishedOnGitFlow: true } : item
      )
    );

    setPublishedProjects((prev) => [
      {
        id: `pub-${repo.id}`,
        owner: repo.owner,
        name: repo.name,
        description: repo.description,
        language: repo.language,
        languageColor: repo.languageColor,
        stars: repo.stars,
        forks: repo.forks,
        issues: repo.openIssues,
        pullRequests: repo.openPullRequests,
        branch: repo.defaultBranch,
        publishedAt: "Published just now",
        deploymentUrl: `gitflow.dev/${repo.owner}/${repo.name}`,
      },
      ...prev,
    ]);

    setSyncNotice(`"${repo.name}" published to GitFlow.`);
  };

  const handleUnpublish = (project: PublishedProject) => {
    setPublishedProjects((prev) => prev.filter((p) => p.id !== project.id));
    setGithubRepos((prev) =>
      prev.map((repo) =>
        repo.name === project.name
          ? { ...repo, publishedOnGitFlow: false }
          : repo
      )
    );
    setSyncNotice(`"${project.name}" removed from GitFlow.`);
  };

  const handleSyncGitHub = () => {
    setGithubRepos((prev) =>
      prev.map((repo, idx) =>
        idx === 0 ? { ...repo, updatedAt: "Synced just now" } : repo
      )
    );
    setSyncNotice("GitHub repositories synced (mockup preview).");
  };

  return (
    <div>
      <PageBanner
        title="Projects"
        description="Manage projects published on GitFlow and browse repositories connected from your GitHub account."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Category Switcher + Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Project categories"
            className="inline-flex items-center gap-1 rounded-md bg-panel p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "published"}
              onClick={() => setActiveCategory("published")}
              className={cn(
                "inline-flex items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer",
                activeCategory === "published"
                  ? "bg-accent-emphasis text-white"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <Octicon name="repo" className="h-3.5 w-3.5" />
              <span>Projetos Publicados</span>
              <span className="font-mono text-[11px] opacity-85 tabular-nums">
                {publishedProjects.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "github"}
              onClick={() => setActiveCategory("github")}
              className={cn(
                "inline-flex items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer",
                activeCategory === "github"
                  ? "bg-accent-emphasis text-white"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden
              >
                <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
              </svg>
              <span>Projetos GitHub</span>
              <span className="font-mono text-[11px] opacity-85 tabular-nums">
                {githubRepos.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {syncNotice && (
              <span className="text-xs font-medium text-success-fg">
                {syncNotice}
              </span>
            )}
            {activeCategory === "github" && (
              <button
                type="button"
                onClick={handleSyncGitHub}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-panel px-3.5 text-xs font-semibold text-fg transition-colors duration-150 hover:border-border-emphasis hover:bg-panel-hover whitespace-nowrap cursor-pointer"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 fill-current text-fg-muted"
                  aria-hidden
                >
                  <path d="M1.705 8.005a.75.75 0 0 1 .834.656 5.5 5.5 0 0 0 9.592 2.97l-1.204-1.204a.25.25 0 0 1 .177-.427h3.646a.25.25 0 0 1 .25.25v3.646a.25.25 0 0 1-.427.177l-1.38-1.38A7.002 7.002 0 0 1 1.05 8.84a.75.75 0 0 1 .656-.834ZM8 2.5a5.487 5.487 0 0 0-4.131 1.869l1.204 1.204A.25.25 0 0 1 4.896 6H1.25A.25.25 0 0 1 1 5.75V2.104a.25.25 0 0 1 .427-.177l1.38 1.38A7.002 7.002 0 0 1 14.95 7.16a.75.75 0 0 1-1.49.178A5.5 5.5 0 0 0 8 2.5Z" />
                </svg>
                <span>Sync GitHub</span>
              </button>
            )}
          </div>
        </div>

        {/* Search + Visibility Filter */}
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
              placeholder={
                activeCategory === "published"
                  ? "Filter published projects..."
                  : "Filter GitHub repositories..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-sm normal-case tracking-normal"
            />
          </div>

          {activeCategory === "github" && (
            <div className="flex items-center gap-1 rounded-md bg-panel p-1 self-start">
              {(["all", "public", "private"] as const).map((vis) => (
                <button
                  key={vis}
                  type="button"
                  onClick={() => setVisibilityFilter(vis)}
                  className={cn(
                    "rounded-sm px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                    visibilityFilter === vis
                      ? "bg-panel-hover text-fg"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  {vis}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Category 1: Projetos Publicados (GitFlow) */}
        {activeCategory === "published" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-muted pb-3">
              <div>
                <h2 className="text-base font-semibold text-fg">
                  Projetos Publicados
                </h2>
                <p className="text-xs text-fg-muted">
                  Projects published and showcased directly inside GitFlow.
                </p>
              </div>
              <span className="font-mono text-xs text-fg-muted tabular-nums">
                {filteredPublished.length} projects
              </span>
            </div>

            {filteredPublished.length === 0 ? (
              <div className="rounded-md border border-border-muted bg-panel p-10 text-center">
                <p className="text-sm font-medium text-fg">
                  No published projects match your filter.
                </p>
                <p className="mt-1 text-xs text-fg-muted">
                  Clear your search or publish a repository from the GitHub tab.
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
              <div className="grid gap-5 md:grid-cols-2">
                {filteredPublished.map((project) => (
                  <article
                    key={project.id}
                    className="flex flex-col justify-between rounded-md border border-border-muted bg-panel p-5 transition-colors duration-150 hover:border-border-emphasis"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Octicon
                            name="repo"
                            className="h-4 w-4 shrink-0 text-accent"
                          />
                          <h3 className="truncate text-sm font-semibold text-fg">
                            {project.owner}/{project.name}
                          </h3>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success-fg shrink-0">
                          <Octicon name="check" className="h-3.5 w-3.5" />
                          Published
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-fg-muted line-clamp-2">
                        {project.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-subtle">
                        <span className="inline-flex items-center gap-1.5 text-fg-muted">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: project.languageColor }}
                            aria-hidden
                          />
                          {project.language}
                        </span>
                        <span aria-hidden>·</span>
                        <span className="font-mono">{project.branch}</span>
                        <span aria-hidden>·</span>
                        <span>{project.publishedAt}</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-border-muted/60 pt-3.5">
                      <div className="flex items-center gap-4 font-mono text-xs text-fg-muted tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon name="star" className="h-3.5 w-3.5" />
                          {project.stars.toLocaleString("en-US")}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon name="repoForked" className="h-3.5 w-3.5" />
                          {project.forks.toLocaleString("en-US")}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon name="issueOpened" className="h-3.5 w-3.5" />
                          {project.issues}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon
                            name="gitPullRequest"
                            className="h-3.5 w-3.5"
                          />
                          {project.pullRequests}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUnpublish(project)}
                        className="text-xs font-medium text-fg-muted transition-colors hover:text-danger-fg cursor-pointer whitespace-nowrap"
                      >
                        Unpublish
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Category 2: Projetos GitHub (API-ready mockup repositories) */}
        {activeCategory === "github" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-muted pb-3">
              <div>
                <h2 className="text-base font-semibold text-fg">
                  Projetos GitHub
                </h2>
                <p className="text-xs text-fg-muted">
                  Repositories synced from GitHub metadata (stars, forks,
                  branches, issues, and visibility).
                </p>
              </div>
              <span className="font-mono text-xs text-fg-muted tabular-nums">
                {filteredGithubRepos.length} repositories
              </span>
            </div>

            {filteredGithubRepos.length === 0 ? (
              <div className="rounded-md border border-border-muted bg-panel p-10 text-center">
                <p className="text-sm font-medium text-fg">
                  No GitHub repositories match your filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setVisibilityFilter("all");
                  }}
                  className="mt-4 inline-flex h-9 items-center rounded-sm bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-border-muted rounded-md border border-border-muted bg-panel">
                {filteredGithubRepos.map((repo) => (
                  <article
                    key={repo.id}
                    className="flex flex-col gap-4 p-5 transition-colors duration-150 hover:bg-panel-hover/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {repo.isPrivate ? (
                          <svg
                            viewBox="0 0 16 16"
                            className="h-4 w-4 shrink-0 fill-attention"
                            aria-hidden
                          >
                            <path d="M4 4a4 4 0 0 1 8 0v2h.25c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-5.5C2 6.784 2.784 6 3.75 6H4Zm8.25 3.5h-8.5a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25ZM10.5 6V4a2.5 2.5 0 1 0-5 0v2Z" />
                          </svg>
                        ) : (
                          <Octicon
                            name="repo"
                            className="h-4 w-4 shrink-0 text-fg-muted"
                          />
                        )}

                        <h3 className="text-sm font-semibold text-accent">
                          {repo.owner}/{repo.name}
                        </h3>

                        <span className="text-xs font-medium text-fg-subtle">
                          {repo.isPrivate ? "Private" : "Public"}
                        </span>
                      </div>

                      <p className="max-w-2xl text-xs leading-relaxed text-fg-muted">
                        {repo.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: repo.languageColor }}
                            aria-hidden
                          />
                          {repo.language}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Octicon name="star" className="h-3.5 w-3.5" />
                          {repo.stars.toLocaleString("en-US")}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Octicon name="repoForked" className="h-3.5 w-3.5" />
                          {repo.forks.toLocaleString("en-US")}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Octicon name="issueOpened" className="h-3.5 w-3.5" />
                          {repo.openIssues}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Octicon
                            name="gitPullRequest"
                            className="h-3.5 w-3.5"
                          />
                          {repo.openPullRequests}
                        </span>
                        <span className="font-mono text-fg-subtle">
                          {repo.defaultBranch} · {repo.license}
                        </span>
                        <span className="text-fg-subtle">{repo.updatedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {repo.publishedOnGitFlow ? (
                        <span className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-success-muted px-3 text-xs font-semibold text-success-fg">
                          <Octicon name="check" className="h-3.5 w-3.5" />
                          Published on GitFlow
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePublishFromGitHub(repo)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-accent-emphasis px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer whitespace-nowrap"
                        >
                          Publish to GitFlow
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
