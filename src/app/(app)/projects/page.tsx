"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { ProjectCard } from "@/components/feed/project-card";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { ProjectPublishModal } from "@/components/projects/project-publish-modal";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PREVIEW_PATHS,
  INITIAL_GITHUB_REPOS,
  INITIAL_PUBLISHED,
  PUBLISH_DURATION_MS,
  PUBLISH_SUCCESS_HOLD_MS,
  WIZARD_STEPS,
  type GitHubRepo,
  type ProjectCategory,
  type ProjectModalForm,
  type ProjectModalState,
  type PublishedProject,
  type VisibilityFilter,
} from "@/lib/projects";

const EMPTY_FORM: ProjectModalForm = {
  name: "",
  description: "",
  language: "",
  branch: "main",
  visibility: "public",
  price: "",
  projectType: "web",
  deploymentUrl: "",
  previewUrl: "",
  coverImage: "",
  license: "MIT",
  tags: "",
  releaseNotes: "",
  previewFiles: DEFAULT_PREVIEW_PATHS,
  hiddenLines: {},
};

const MAX_BATCHES = 4;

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

  const [projectModal, setProjectModal] = useState<ProjectModalState | null>(
    null
  );
  const [modalForm, setModalForm] = useState<ProjectModalForm>(EMPTY_FORM);
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardDirection, setWizardDirection] = useState<"next" | "prev">(
    "next"
  );
  const [stepError, setStepError] = useState<string | null>(null);
  const [publishPhase, setPublishPhase] = useState<
    "idle" | "publishing" | "success"
  >("idle");
  const [publishProgress, setPublishProgress] = useState(0);

  const modalScrollRef = useRef<HTMLDivElement>(null);
  const publishRafRef = useRef<number | null>(null);
  const publishTimeoutRef = useRef<number | null>(null);
  const publishedBatchRef = useRef(1);
  const githubBatchRef = useRef(1);
  const [hasMorePublished, setHasMorePublished] = useState(true);
  const [hasMoreGithub, setHasMoreGithub] = useState(true);

  const clearPublishTimers = useCallback(() => {
    if (publishRafRef.current !== null) {
      cancelAnimationFrame(publishRafRef.current);
      publishRafRef.current = null;
    }
    if (publishTimeoutRef.current !== null) {
      window.clearTimeout(publishTimeoutRef.current);
      publishTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => clearPublishTimers, [clearPublishTimers]);

  useEffect(() => {
    if (!projectModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && publishPhase === "idle") {
        setProjectModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [projectModal, publishPhase]);

  const goToStep = (target: number) => {
    if (publishPhase !== "idle") return;
    const clamped = Math.max(0, Math.min(WIZARD_STEPS.length - 1, target));
    if (clamped === wizardStep) return;
    if (clamped > 0 && !modalForm.name.trim()) {
      setStepError("Project name is required before continuing.");
      setWizardStep(0);
      return;
    }
    setStepError(null);
    setWizardDirection(clamped > wizardStep ? "next" : "prev");
    setWizardStep(clamped);
    modalScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoadMorePublished = useCallback(() => {
    publishedBatchRef.current += 1;
    const next = publishedBatchRef.current;
    if (next >= MAX_BATCHES) setHasMorePublished(false);
    setPublishedProjects((curr) => [
      ...curr,
      ...INITIAL_PUBLISHED.map((item, idx) => ({
        ...item,
        id: `${item.id}-more-${next}-${idx}`,
      })),
    ]);
  }, []);

  const handleLoadMoreGithub = useCallback(() => {
    githubBatchRef.current += 1;
    const next = githubBatchRef.current;
    if (next >= MAX_BATCHES) setHasMoreGithub(false);
    setGithubRepos((curr) => [
      ...curr,
      ...INITIAL_GITHUB_REPOS.map((item, idx) => ({
        ...item,
        id: `${item.id}-more-${next}-${idx}`,
      })),
    ]);
  }, []);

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
    setModalForm({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      branch: repo.defaultBranch,
      visibility: repo.isPrivate ? "private" : "public",
      price: repo.isPrivate ? "149.00" : "",
      projectType: "web",
      deploymentUrl: `gitflow.dev/${repo.owner}/${repo.name}`,
      previewUrl: "",
      coverImage: "",
      license: repo.license,
      tags: `${repo.language.toLowerCase()}, open-source`,
      releaseNotes: `Initial release of ${repo.name} synced from GitHub.`,
      previewFiles: repo.files ?? DEFAULT_PREVIEW_PATHS,
      hiddenLines: {},
    });
    clearPublishTimers();
    setPublishPhase("idle");
    setPublishProgress(0);
    setWizardStep(0);
    setWizardDirection("next");
    setStepError(null);
    setProjectModal({ mode: "publish", repo });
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

  const handleOpenEdit = (project: PublishedProject) => {
    setModalForm({
      name: project.name,
      description: project.description,
      language: project.language,
      branch: project.branch,
      visibility: project.visibility ?? "public",
      price: project.price ? String(project.price) : "",
      projectType: project.type ?? "web",
      deploymentUrl: project.deploymentUrl,
      previewUrl: project.previewUrl ?? "",
      coverImage: project.coverImage ?? "",
      license: "MIT",
      tags: `${project.language.toLowerCase()}, gitflow`,
      releaseNotes: "",
      previewFiles: project.previewFiles ?? DEFAULT_PREVIEW_PATHS,
      hiddenLines: project.hiddenLines ?? {},
    });
    clearPublishTimers();
    setPublishPhase("idle");
    setPublishProgress(0);
    setWizardStep(0);
    setWizardDirection("next");
    setStepError(null);
    setProjectModal({ mode: "edit", project });
  };

  const handleSubmitProjectModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectModal || publishPhase !== "idle") return;

    if (wizardStep < WIZARD_STEPS.length - 1) {
      goToStep(wizardStep + 1);
      return;
    }

    if (!modalForm.name.trim()) {
      setStepError("Project name is required before continuing.");
      setWizardDirection("prev");
      setWizardStep(0);
      return;
    }

    const activeModal = projectModal;
    const cleanName = modalForm.name.trim();
    const cleanDescription = modalForm.description.trim();
    const cleanLanguage = modalForm.language.trim() || "TypeScript";
    const cleanBranch = modalForm.branch.trim() || "main";
    const cleanDeploymentUrl = modalForm.deploymentUrl.trim();
    const cleanPreviewUrl = modalForm.previewUrl.trim() || undefined;
    const cleanCoverImage = modalForm.coverImage.trim() || undefined;

    clearPublishTimers();
    setPublishPhase("publishing");
    setPublishProgress(0);
    modalScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });

    let startedAt: number | null = null;

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const elapsed = now - startedAt;
      const ratio = Math.min(1, elapsed / PUBLISH_DURATION_MS);
      const eased =
        ratio < 0.5
          ? 4 * ratio * ratio * ratio
          : 1 - Math.pow(-2 * ratio + 2, 3) / 2;
      setPublishProgress(Math.round(eased * 100));

      if (ratio < 1) {
        publishRafRef.current = requestAnimationFrame(tick);
        return;
      }

      publishRafRef.current = null;
      setPublishProgress(100);
      setPublishPhase("success");

      if (activeModal.mode === "edit") {
        setPublishedProjects((prev) =>
          prev.map((p) =>
            p.id === activeModal.project.id
              ? {
                  ...p,
                  name: cleanName,
                  description: cleanDescription,
                  language: cleanLanguage,
                  branch: cleanBranch,
                  deploymentUrl: cleanDeploymentUrl || p.deploymentUrl,
                  previewUrl: cleanPreviewUrl,
                  coverImage: cleanCoverImage,
                  previewFiles: modalForm.previewFiles,
                  hiddenLines: modalForm.hiddenLines,
                }
              : p
          )
        );
        setSyncNotice(`"${cleanName}" updated.`);
      } else {
        const { repo } = activeModal;
        setGithubRepos((prev) =>
          prev.map((item) =>
            item.id === repo.id ? { ...item, publishedOnGitFlow: true } : item
          )
        );
        setPublishedProjects((prev) => [
          {
            id: `pub-${repo.id}`,
            owner: repo.owner,
            name: cleanName,
            description: cleanDescription,
            language: cleanLanguage,
            languageColor: repo.languageColor,
            stars: repo.stars,
            forks: repo.forks,
            issues: repo.openIssues,
            pullRequests: repo.openPullRequests,
            branch: cleanBranch,
            publishedAt: "Published just now",
            deploymentUrl:
              cleanDeploymentUrl || `gitflow.dev/${repo.owner}/${cleanName}`,
            previewUrl: cleanPreviewUrl,
            coverImage: cleanCoverImage,
            previewFiles: modalForm.previewFiles,
            hiddenLines: modalForm.hiddenLines,
          },
          ...prev,
        ]);
        setSyncNotice(`"${cleanName}" published to GitFlow.`);
      }

      publishTimeoutRef.current = window.setTimeout(() => {
        publishTimeoutRef.current = null;
        setPublishPhase("idle");
        setPublishProgress(0);
        setProjectModal(null);
      }, PUBLISH_SUCCESS_HOLD_MS);
    };

    publishRafRef.current = requestAnimationFrame(tick);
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
            className="inline-flex items-center gap-1 rounded-none bg-panel p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "published"}
              onClick={() => setActiveCategory("published")}
              className={cn(
                "inline-flex items-center gap-2 rounded-none px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer",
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
                "inline-flex items-center gap-2 rounded-none px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer",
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
                <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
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
            {activeCategory === "github" && (
              <button
                type="button"
                onClick={handleSyncGitHub}
                className="inline-flex h-9 items-center gap-2 rounded-none border border-border bg-panel px-3.5 text-xs font-semibold text-fg transition-colors duration-150 hover:border-border-emphasis hover:bg-panel-hover whitespace-nowrap cursor-pointer"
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

        {/* Category 1: Published Projects */}
        {activeCategory === "published" && (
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
                {filteredPublished.length} projects
              </span>
            </div>

            {filteredPublished.length === 0 ? (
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
                    onClick={() => setSearchQuery("")}
                    className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <>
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
                              handleOpenEdit(project);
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
                              handleUnpublish(project);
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
                  onLoadMore={handleLoadMorePublished}
                  hasMore={hasMorePublished}
                  totalLoaded={filteredPublished.length}
                  itemLabel="published projects"
                />
              </>
            )}
          </section>
        )}

        {/* Category 2: GitHub Projects */}
        {activeCategory === "github" && (
          <section className="space-y-5">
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
              <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
                <p className="text-sm font-medium text-fg">
                  No GitHub repositories match your filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setVisibilityFilter("all");
                  }}
                  className="mt-4 inline-flex h-9 items-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white hover:bg-accent cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
                  {filteredGithubRepos.map((repo) => (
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
                              <Octicon
                                name="repoForked"
                                className="h-3.5 w-3.5"
                              />
                              {repo.forks.toLocaleString("en-US")}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                              <Octicon
                                name="issueOpened"
                                className="h-3.5 w-3.5"
                              />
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
                            <span className="text-fg-subtle">
                              {repo.updatedAt}
                            </span>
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
                                handlePublishFromGitHub(repo);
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
                  onLoadMore={handleLoadMoreGithub}
                  hasMore={hasMoreGithub}
                  totalLoaded={filteredGithubRepos.length}
                  itemLabel="repositories"
                />
              </>
            )}
          </section>
        )}
      </div>

      {projectModal && (
        <ProjectPublishModal
          projectModal={projectModal}
          modalForm={modalForm}
          setModalForm={setModalForm}
          wizardStep={wizardStep}
          wizardDirection={wizardDirection}
          stepError={stepError}
          setStepError={setStepError}
          publishPhase={publishPhase}
          publishProgress={publishProgress}
          modalScrollRef={modalScrollRef}
          onGoToStep={goToStep}
          onClose={() => setProjectModal(null)}
          onSubmit={handleSubmitProjectModal}
        />
      )}
    </div>
  );
}
