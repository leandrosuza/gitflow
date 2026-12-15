"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { ProjectCard } from "@/components/feed/project-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  INITIAL_PUBLISHED,
  INITIAL_GITHUB_REPOS,
  type PublishedProject,
  type GitHubRepo,
  type ProjectCategory,
  type VisibilityFilter,
} from "@/lib/projects";

export default function ProjectsPage() {
  const router = useRouter();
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
        eyebrow="Repositories"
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
              <span>Published Projects</span>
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
              <span>GitHub Projects</span>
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
            {activeCategory === "published" && (
              <Link href="/projects/publish">
                <Button size="sm">
                  <Octicon name="plus" className="h-3.5 w-3.5" />
                  Publish Project
                </Button>
              </Link>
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
        <FilterBar>
          <SearchInput
            placeholder={
              activeCategory === "published"
                ? "Filter published projects..."
                : "Filter GitHub repositories..."
            }
            value={searchQuery}
            onChange={setSearchQuery}
          />

          {activeCategory === "github" && (
            <>
              <FilterDivider />
              <FilterGroup
                label="Visibility"
                options={[
                  { value: "all", label: "All" },
                  { value: "public", label: "Public" },
                  { value: "private", label: "Private" },
                ]}
                value={visibilityFilter}
                onChange={setVisibilityFilter}
              />
            </>
          )}
        </FilterBar>

        {/* Category 1: Published Projects (GitFlow) */}
        {activeCategory === "published" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-muted pb-3">
              <div>
                <h2 className="text-base font-semibold text-fg">
                  Published Projects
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
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="relative group">
                      <ProjectCard
                        title={`${project.owner}/${project.name}`}
                        description={project.description}
                        language={project.language}
                        stars={project.stars}
                        forks={project.forks}
                        issues={project.issues}
                        pullRequests={project.pullRequests}
                        image={project.coverImage}
                        visibility={project.visibility}
                        price={project.price}
                      />
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-success/10 text-success-fg text-xs font-medium backdrop-blur-sm">
                          <Octicon name="check" className="h-3 w-3" />
                          Published
                      </span>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); handleUnpublish(project); }}
                        className="p-1.5 rounded-md bg-panel/80 text-fg-muted hover:text-danger-fg hover:bg-panel backdrop-blur-sm transition-colors cursor-pointer"
                        title="Unpublish"
                      >
                        <Octicon name="trash" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Category 2: GitHub Projects (API-ready mockup repositories) */}
        {activeCategory === "github" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-muted pb-3">
              <div>
                <h2 className="text-base font-semibold text-fg">
                  GitHub Projects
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
                  <Link key={repo.id} href={`/projects/${repo.id}`}>
                    <article
                      className="flex flex-col gap-4 p-5 transition-colors duration-150 hover:bg-panel-hover/50 sm:flex-row sm:items-center sm:justify-between cursor-pointer"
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
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/projects/publish?repo=${repo.id}`);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-accent-emphasis px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer whitespace-nowrap"
                        >
                          Publish to GitFlow
                        </button>
                      )}
                    </div>
                  </article>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
