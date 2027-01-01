"use client";

import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { FilterPills, SearchInput } from "@/components/ui/filter-bar";
import type { TeamProject } from "@/lib/teams";

interface TeamProjectsTabProps {
  projects: TeamProject[];
  availableLanguages: string[];
  projectQuery: string;
  onProjectQueryChange: (value: string) => void;
  selectedLanguage: string;
  onSelectedLanguageChange: (value: string) => void;
  onResetFilters: () => void;
}

export function TeamProjectsTab({
  projects,
  availableLanguages,
  projectQuery,
  onProjectQueryChange,
  selectedLanguage,
  onSelectedLanguageChange,
  onResetFilters,
}: TeamProjectsTabProps) {
  return (
    <div className="space-y-5">
      <div className="bg-panel rounded-none border border-border-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          placeholder="Filter repositories..."
          value={projectQuery}
          onChange={onProjectQueryChange}
          className="sm:max-w-xs"
        />

        <FilterPills
          options={availableLanguages}
          value={selectedLanguage}
          onChange={onSelectedLanguageChange}
        />
      </div>

      {projects.length === 0 ? (
        <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
          <Octicon name="repo" className="h-8 w-8 text-fg-subtle mx-auto mb-2" />
          <p className="text-sm font-medium text-fg">No matching repositories</p>
          <p className="text-xs text-fg-muted mt-1">
            Try clearing the search query or selecting a different language filter.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={onResetFilters}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={
                project.owner
                  ? `/projects/${encodeURIComponent(project.name)}?owner=${encodeURIComponent(project.owner)}`
                  : `/projects/${encodeURIComponent(project.id)}`
              }
              className="group bg-panel rounded-none border border-border-muted hover:border-accent/50 transition-colors overflow-hidden flex flex-col"
            >
              <div className="relative h-28 overflow-hidden border-b border-border-muted bg-gradient-to-br from-accent-emphasis/15 via-canvas-inset to-panel">
                {project.coverImage ? (
                  <img
                    src={project.coverImage}
                    alt={project.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Octicon name="repo" className="h-12 w-12 text-fg-subtle opacity-50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Octicon
                      name="repo"
                      className="h-4 w-4 text-fg-muted shrink-0"
                    />
                    <h3 className="text-sm font-semibold text-fg group-hover:text-accent transition-colors truncate">
                      {project.name}
                    </h3>
                  </div>
                  <p className="text-xs text-fg-muted mt-1.5 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-muted text-xs text-fg-muted">
                  <span className="inline-flex items-center gap-1.5 font-medium text-fg">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: project.languageColor }}
                    />
                    {project.language}
                  </span>

                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Octicon name="star" className="h-3.5 w-3.5" />
                      {project.stars.toLocaleString("en-US")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Octicon name="repoForked" className="h-3.5 w-3.5" />
                      {project.forks.toLocaleString("en-US")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Octicon name="issueOpened" className="h-3.5 w-3.5" />
                      {project.issues}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Octicon name="gitPullRequest" className="h-3.5 w-3.5" />
                      {project.pullRequests}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
