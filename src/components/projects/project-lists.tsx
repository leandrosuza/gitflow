"use client";

import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { ProjectCard } from "@/components/feed/project-card";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import type { GitHubRepo, PublishedProject } from "@/lib/projects";

interface PublishedProjectsSectionProps {
  projects: PublishedProject[];
  searchQuery: string;
  hasMore: boolean;
  onClearSearch: () => void;
  onLoadMore: () => void;
  onEdit: (project: PublishedProject) => void;
  onUnpublish: (project: PublishedProject) => void;
}

export function PublishedProjectsSection({
  projects,
  searchQuery,
  hasMore,
  onClearSearch,
  onLoadMore,
  onEdit,
  onUnpublish,
}: PublishedProjectsSectionProps) {
  return (
    <section className="space-y-5">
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
          {projects.length} projects
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
          <p className="text-sm font-medium text-fg">
            No published projects match your filter.
          </p>
          <p className="mt-1 text-xs text-fg-muted">
            Clear your search or publish a repository from the GitHub tab.
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((project) => (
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
                  />

                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-none bg-success/10 text-success-fg text-xs font-medium backdrop-blur-sm">
                      <Octicon name="check" className="h-3 w-3" />
                      Published
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onEdit(project);
                      }}
                      className="p-1.5 bg-panel/80 text-fg-muted hover:text-accent hover:bg-panel backdrop-blur-sm transition-colors cursor-pointer"
                      title="Edit project"
                      aria-label="Edit project"
                    >
                      <Octicon name="pencil" className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onUnpublish(project);
                      }}
                      className="p-1.5 bg-panel/80 text-fg-muted hover:text-danger-fg hover:bg-panel backdrop-blur-sm transition-colors cursor-pointer"
                      title="Unpublish"
                      aria-label="Unpublish project"
                    >
                      <Octicon name="trash" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <InfiniteScrollSentinel
            onLoadMore={onLoadMore}
            hasMore={hasMore}
            totalLoaded={projects.length}
            itemLabel="published projects"
          />
        </>
      )}
    </section>
  );
}

interface GithubReposSectionProps {
  repos: GitHubRepo[];
  hasMore: boolean;
  onResetFilters: () => void;
  onLoadMore: () => void;
  onPublishRepo: (repo: GitHubRepo) => void;
}

export function GithubReposSection({
  repos,
  hasMore,
  onResetFilters,
  onLoadMore,
  onPublishRepo,
}: GithubReposSectionProps) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between border-b border-border-muted pb-3">
        <div>
          <h2 className="text-base font-semibold text-fg">
            GitHub Projects
          </h2>
          <p className="text-xs text-fg-muted">
            Repositories synced from GitHub metadata (stars, forks, branches,
            issues, and visibility).
          </p>
        </div>
        <span className="font-mono text-xs text-fg-muted tabular-nums">
          {repos.length} repositories
        </span>
      </div>

      {repos.length === 0 ? (
        <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
          <p className="text-sm font-medium text-fg">
            No GitHub repositories match your filter.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
            {repos.map((repo) => (
              <Link key={repo.id} href={`/projects/${repo.id}`}>
                <article className="flex flex-col gap-4 p-5 transition-colors duration-150 hover:bg-panel-hover/50 sm:flex-row sm:items-center sm:justify-between cursor-pointer">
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
                        <Octicon name="gitPullRequest" className="h-3.5 w-3.5" />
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
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-none bg-success-muted px-3 text-xs font-semibold text-success-fg">
                        <Octicon name="check" className="h-3.5 w-3.5" />
                        Published on GitFlow
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onPublishRepo(repo);
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-none bg-accent-emphasis px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer whitespace-nowrap"
                      >
                        Publish to GitFlow
                      </button>
                    )}
                  </div>
                </article>
              </Link>
            ))}
          </div>

          <InfiniteScrollSentinel
            onLoadMore={onLoadMore}
            hasMore={hasMore}
            totalLoaded={repos.length}
            itemLabel="repositories"
          />
        </>
      )}
    </section>
  );
}
