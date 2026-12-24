"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { VSCodePreviewCard } from "@/components/projects/vscode-preview-card";
import Link from "next/link";

type ProjectCategory = "published" | "github";
type VisibilityFilter = "all" | "public" | "private";

const WIZARD_STEPS = [
  { id: "general", label: "General information" },
  { id: "stack", label: "Repository & stack" },
  { id: "preview-files", label: "Preview files" },
  { id: "presentation", label: "Presentation & release" },
  { id: "review", label: "Review" },
] as const;

const PROJECT_CATEGORY_LABELS: Record<string, string> = {
  web: "Web Application",
  mobile: "Mobile App",
  api: "API / Backend",
  library: "Library / SDK",
  cli: "CLI Tool",
  other: "Other",
};

const PUBLISH_STAGES = {
  publish: [
    { label: "Validating repository metadata", threshold: 0 },
    { label: "Configuring preview file tree", threshold: 25 },
    { label: "Syncing branch & deployment URL", threshold: 52 },
    { label: "Publishing project to GitFlow", threshold: 78 },
  ],
  edit: [
    { label: "Validating updated fields", threshold: 0 },
    { label: "Updating preview configuration", threshold: 25 },
    { label: "Syncing repository metadata", threshold: 52 },
    { label: "Applying changes on GitFlow", threshold: 78 },
  ],
} as const;

const MATRIX_DELAYS_MS = [0, 110, 220, 110, 220, 330, 220, 330, 440];
const PUBLISH_DURATION_MS = 3800;
const PUBLISH_SUCCESS_HOLD_MS = 850;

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
  previewUrl?: string;
  coverImage?: string;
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
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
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
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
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
    coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&q=80",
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
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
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
  const [projectModal, setProjectModal] = useState<
    | { mode: "edit"; project: PublishedProject }
    | { mode: "publish"; repo: GitHubRepo }
    | null
  >(null);
  const [modalForm, setModalForm] = useState({
    name: "",
    description: "",
    language: "",
    branch: "main",
    visibility: "public" as "public" | "private",
    price: "",
    projectType: "web",
    deploymentUrl: "",
    previewUrl: "",
    coverImage: "",
    license: "MIT",
    tags: "",
    releaseNotes: "",
  });
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardDirection, setWizardDirection] = useState<"next" | "prev">("next");
  const [stepError, setStepError] = useState<string | null>(null);
  const [publishPhase, setPublishPhase] = useState<"idle" | "publishing" | "success">("idle");
  const [publishProgress, setPublishProgress] = useState(0);
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const publishRafRef = useRef<number | null>(null);
  const publishTimeoutRef = useRef<number | null>(null);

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

  const publishedBatchRef = useRef(1);
  const githubBatchRef = useRef(1);
  const [hasMorePublished, setHasMorePublished] = useState(true);
  const [hasMoreGithub, setHasMoreGithub] = useState(true);
  const MAX_BATCHES = 4;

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
      visibility: "public",
      price: "",
      projectType: "web",
      deploymentUrl: project.deploymentUrl,
      previewUrl: project.previewUrl ?? "",
      coverImage: project.coverImage ?? "",
      license: "MIT",
      tags: `${project.language.toLowerCase()}, gitflow`,
      releaseNotes: "",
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
      // Smooth easeInOutCubic curve for a calm, polished load feel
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

      {projectModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              modalForm.name.trim() ||
              (projectModal.mode === "edit"
                ? projectModal.project.name
                : projectModal.repo.name)
            }
            className="fixed inset-0 z-[100] h-dvh w-screen overflow-hidden bg-bg"
          >
            <form
              id="project-fullscreen-form"
              onSubmit={handleSubmitProjectModal}
              className="relative h-full w-full"
            >
              {/* Fixed Modal Navbar — full width, zero outer margin, centered title only, bottom border line */}
              <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-center border-b border-border-muted bg-panel px-6">
                <h2 className="max-w-3xl truncate text-base font-semibold text-fg">
                  {modalForm.name.trim() ||
                    (projectModal.mode === "edit"
                      ? projectModal.project.name
                      : projectModal.repo.name)}
                </h2>
              </header>

              {/* Internally Scrollable Content — Centered Checkout Wizard */}
              <div
                ref={modalScrollRef}
                className="primer-scrollbar absolute inset-x-0 top-16 bottom-16 flex flex-col overflow-y-auto px-6 py-8"
              >
                <div className="mx-auto my-auto flex w-full max-w-3xl flex-col gap-6">
                  {publishPhase !== "idle" ? (
                    <div
                      key="publish-progress-view"
                      className="animate-step-next mx-auto w-full max-w-xl border border-border-muted bg-panel p-8 space-y-6"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          {publishPhase === "success" ? (
                            <div className="animate-publish-check flex h-12 w-12 shrink-0 items-center justify-center rounded-none border border-success-fg/50 bg-success-muted text-success-fg">
                              <Octicon name="check" className="h-6 w-6" />
                            </div>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="grid h-12 w-12 shrink-0 grid-cols-3 gap-1 border border-border-muted bg-canvas-inset p-1.5"
                            >
                              {MATRIX_DELAYS_MS.map((delay, idx) => (
                                <span
                                  key={idx}
                                  className="animate-publish-tile block rounded-none bg-accent"
                                  style={{ animationDelay: `${delay}ms` }}
                                />
                              ))}
                            </div>
                          )}

                          <div>
                            <h3 className="text-base font-semibold text-fg">
                              {publishPhase === "success"
                                ? projectModal.mode === "edit"
                                  ? "Alterações salvas"
                                  : "Projeto publicado"
                                : projectModal.mode === "edit"
                                  ? "Salvando alterações..."
                                  : "Publicando projeto..."}
                            </h3>
                            <p className="mt-0.5 text-xs text-fg-muted">
                              {publishPhase === "success"
                                ? projectModal.mode === "edit"
                                  ? "Your updates are now live on GitFlow."
                                  : "Your repository is now live on GitFlow."
                                : `${modalForm.name.trim() || (projectModal.mode === "edit" ? projectModal.project.name : projectModal.repo.name)} · ${modalForm.branch.trim() || "main"}`}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "font-mono text-2xl font-semibold tabular-nums",
                            publishPhase === "success"
                              ? "text-success-fg"
                              : "text-fg"
                          )}
                        >
                          {String(publishProgress).padStart(2, "0")}%
                        </span>
                      </div>

                      <div className="relative h-1.5 w-full overflow-hidden rounded-none border border-border-muted bg-canvas-inset">
                        <div
                          className={cn(
                            "relative h-full overflow-hidden rounded-none transition-colors duration-300",
                            publishPhase === "success"
                              ? "bg-success-fg"
                              : "bg-accent-emphasis"
                          )}
                          style={{ width: `${publishProgress}%` }}
                        >
                          {publishPhase === "publishing" && (
                            <span
                              aria-hidden="true"
                              className="animate-publish-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                            />
                          )}
                        </div>
                      </div>

                      <ul className="divide-y divide-border-muted border border-border-muted bg-canvas-inset">
                        {PUBLISH_STAGES[projectModal.mode].map((stage, idx, list) => {
                          const nextThreshold = list[idx + 1]?.threshold ?? 101;
                          const isDone =
                            publishPhase === "success" ||
                            publishProgress >= nextThreshold;
                          const isActive =
                            publishPhase === "publishing" &&
                            !isDone &&
                            publishProgress >= stage.threshold;

                          return (
                            <li
                              key={stage.label}
                              className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={cn(
                                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-none border transition-colors duration-200",
                                    isDone
                                      ? "border-success-fg bg-success-fg text-white"
                                      : isActive
                                        ? "border-accent bg-accent/20"
                                        : "border-border-muted bg-transparent"
                                  )}
                                >
                                  {isDone ? (
                                    <Octicon name="check" className="h-3 w-3" />
                                  ) : isActive ? (
                                    <span className="h-1.5 w-1.5 rounded-none bg-accent animate-pulse" />
                                  ) : null}
                                </span>
                                <span
                                  className={cn(
                                    "transition-colors duration-200",
                                    isDone
                                      ? "text-fg"
                                      : isActive
                                        ? "font-medium text-fg"
                                        : "text-fg-subtle"
                                  )}
                                >
                                  {stage.label}
                                </span>
                              </div>
                              <span
                                className={cn(
                                  "font-mono text-[10px] uppercase tracking-wider",
                                  isDone
                                    ? "text-success-fg"
                                    : isActive
                                      ? "text-accent"
                                      : "text-fg-subtle"
                                )}
                              >
                                {isDone ? "Done" : isActive ? "Running" : "Queued"}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : (
                    <>
                  {/* Minimal Centered Dash Stepper (- - - - -) */}
                  <nav
                    aria-label="Publication steps"
                    className="flex flex-col items-center gap-3 pb-2"
                  >
                    <div className="flex items-center justify-center gap-2.5">
                      {WIZARD_STEPS.map((step, index) => {
                        const isActive = index === wizardStep;
                        const isCompleted = index < wizardStep;
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => goToStep(index)}
                            aria-current={isActive ? "step" : undefined}
                            aria-label={`Step ${index + 1}: ${step.label}`}
                            title={step.label}
                            className="group flex h-6 items-center cursor-pointer"
                          >
                            <span
                              className={cn(
                                "block h-1 rounded-none transition-all duration-300 ease-out",
                                isActive
                                  ? "w-14 bg-accent"
                                  : isCompleted
                                    ? "w-10 bg-accent-emphasis group-hover:bg-accent"
                                    : "w-10 bg-border-muted group-hover:bg-border-emphasis"
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-fg-muted">
                      <span className="font-mono text-fg-subtle">
                        {String(wizardStep + 1).padStart(2, "0")} /{" "}
                        {String(WIZARD_STEPS.length).padStart(2, "0")}
                      </span>
                      <span className="text-border-emphasis">·</span>
                      <span className="text-fg">
                        {WIZARD_STEPS[wizardStep].label}
                      </span>
                    </div>
                  </nav>

                  {/* Step 1: General Information */}
                  {wizardStep === 0 && (
                    <div
                      key="step-general"
                      className={cn(
                        "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                        wizardDirection === "next"
                          ? "animate-step-next"
                          : "animate-step-prev"
                      )}
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-fg">
                          General information
                        </h3>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          Core details displayed on the project card and repository page.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Project name
                          </label>
                          <input
                            type="text"
                            required
                            value={modalForm.name}
                            onChange={(e) => {
                              setStepError(null);
                              setModalForm((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }));
                            }}
                            placeholder="my-project"
                            className={cn(
                              "h-10 w-full rounded-none border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent",
                              stepError ? "border-danger-fg" : "border-border"
                            )}
                          />
                          {stepError && (
                            <p className="mt-1.5 text-xs text-danger-fg">
                              {stepError}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Deployment URL
                          </label>
                          <input
                            type="text"
                            value={modalForm.deploymentUrl}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                deploymentUrl: e.target.value,
                              }))
                            }
                            placeholder="gitflow.dev/owner/project"
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Description
                        </label>
                        <textarea
                          rows={4}
                          value={modalForm.description}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Short summary of what this project does..."
                          className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 2: Repository & Stack */}
                  {wizardStep === 1 && (
                    <div
                      key="step-stack"
                      className={cn(
                        "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                        wizardDirection === "next"
                          ? "animate-step-next"
                          : "animate-step-prev"
                      )}
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-fg">
                          Repository & stack
                        </h3>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          Mockup repository metadata synced with GitHub.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Primary language
                          </label>
                          <input
                            type="text"
                            value={modalForm.language}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                language: e.target.value,
                              }))
                            }
                            placeholder="TypeScript"
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Default branch
                          </label>
                          <input
                            type="text"
                            value={modalForm.branch}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                branch: e.target.value,
                              }))
                            }
                            placeholder="main"
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 font-mono text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            License
                          </label>
                          <select
                            value={modalForm.license}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                license: e.target.value,
                              }))
                            }
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
                          >
                            <option value="MIT">MIT</option>
                            <option value="Apache-2.0">Apache-2.0</option>
                            <option value="GPL-3.0">GPL-3.0</option>
                            <option value="BSD-3-Clause">BSD-3-Clause</option>
                            <option value="Proprietary">Proprietary</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Category
                          </label>
                          <select
                            value={modalForm.projectType}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                projectType: e.target.value,
                              }))
                            }
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
                          >
                            <option value="web">Web Application</option>
                            <option value="mobile">Mobile App</option>
                            <option value="api">API / Backend</option>
                            <option value="library">Library / SDK</option>
                            <option value="cli">CLI Tool</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Visibility
                          </label>
                          <div className="grid h-10 grid-cols-2 rounded-none border border-border bg-canvas-inset">
                            {(["public", "private"] as const).map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() =>
                                  setModalForm((prev) => ({
                                    ...prev,
                                    visibility: option,
                                  }))
                                }
                                className={cn(
                                  "rounded-none text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                                  modalForm.visibility === option
                                    ? "bg-accent-emphasis text-white"
                                    : "text-fg-muted hover:text-fg"
                                )}
                              >
                                {option === "public" ? "Public" : "Private"}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {modalForm.visibility === "private" && (
                        <div className="border-t border-border-muted pt-4">
                          <div className="max-w-xs">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                              Project value (private)
                            </label>
                            <div className="flex h-10 rounded-none border border-border bg-canvas-inset focus-within:border-accent">
                              <span className="flex items-center border-r border-border px-3 font-mono text-xs text-fg-muted">
                                R$
                              </span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={modalForm.price}
                                onChange={(e) =>
                                  setModalForm((prev) => ({
                                    ...prev,
                                    price: e.target.value,
                                  }))
                                }
                                placeholder="149.00"
                                className="w-full bg-transparent px-3 font-mono text-sm text-fg placeholder:text-fg-subtle outline-none"
                              />
                            </div>
                            <p className="mt-1.5 text-[11px] text-fg-subtle">
                              Set a price to grant full repository access beyond preview files.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 3: VS Code Mockup File Tree & Preview Selector (kept mounted to preserve selections) */}
                  <div
                    className={cn(
                      wizardStep === 2
                        ? wizardDirection === "next"
                          ? "animate-step-next"
                          : "animate-step-prev"
                        : "hidden"
                    )}
                  >
                    <VSCodePreviewCard
                      projectName={
                        modalForm.name.trim() ||
                        (projectModal.mode === "edit"
                          ? projectModal.project.name
                          : projectModal.repo.name)
                      }
                      language={modalForm.language}
                      branch={modalForm.branch}
                    />
                  </div>

                  {/* Step 4: Presentation & Release Notes */}
                  {wizardStep === 3 && (
                    <div
                      key="step-presentation"
                      className={cn(
                        "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                        wizardDirection === "next"
                          ? "animate-step-next"
                          : "animate-step-prev"
                      )}
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-fg">
                          Presentation & release notes
                        </h3>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          Optional visual cover, discovery tags, and initial release notes.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Website preview URL{" "}
                            <span className="font-normal normal-case tracking-normal text-fg-subtle">
                              (optional)
                            </span>
                          </label>
                          <input
                            type="url"
                            value={modalForm.previewUrl}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                previewUrl: e.target.value,
                              }))
                            }
                            placeholder="https://preview.example.com"
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Cover image URL
                          </label>
                          <input
                            type="url"
                            value={modalForm.coverImage}
                            onChange={(e) =>
                              setModalForm((prev) => ({
                                ...prev,
                                coverImage: e.target.value,
                              }))
                            }
                            placeholder="https://images.unsplash.com/..."
                            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Tags (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={modalForm.tags}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              tags: e.target.value,
                            }))
                          }
                          placeholder="react, typescript, architecture"
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Release notes
                        </label>
                        <textarea
                          rows={4}
                          value={modalForm.releaseNotes}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              releaseNotes: e.target.value,
                            }))
                          }
                          placeholder="Highlights, architecture decisions, or changelog notes..."
                          className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 5: Checkout-style Review Summary */}
                  {wizardStep === 4 && (
                    <div
                      key="step-review"
                      className={cn(
                        "border border-border-muted bg-panel divide-y divide-border-muted",
                        wizardDirection === "next"
                          ? "animate-step-next"
                          : "animate-step-prev"
                      )}
                    >
                      <div className="p-6 sm:px-8">
                        <h3 className="text-sm font-semibold text-fg">
                          Review before{" "}
                          {projectModal.mode === "edit" ? "saving" : "publishing"}
                        </h3>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          Confirm all project details below. Select any section to make changes.
                        </p>
                      </div>

                      <div className="p-6 sm:px-8 space-y-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            General information
                          </span>
                          <button
                            type="button"
                            onClick={() => goToStep(0)}
                            className="text-xs font-medium text-accent hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Project name
                            </dt>
                            <dd className="mt-0.5 font-medium text-fg">
                              {modalForm.name.trim() || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Deployment URL
                            </dt>
                            <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                              {modalForm.deploymentUrl.trim() || "Auto-generated"}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Description
                            </dt>
                            <dd className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                              {modalForm.description.trim() || "No description provided."}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="p-6 sm:px-8 space-y-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Repository & stack
                          </span>
                          <button
                            type="button"
                            onClick={() => goToStep(1)}
                            className="text-xs font-medium text-accent hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Language
                            </dt>
                            <dd className="mt-0.5 text-xs font-medium text-fg">
                              {modalForm.language.trim() || "TypeScript"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Branch
                            </dt>
                            <dd className="mt-0.5 font-mono text-xs text-fg">
                              {modalForm.branch.trim() || "main"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              License
                            </dt>
                            <dd className="mt-0.5 text-xs text-fg">
                              {modalForm.license}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Category
                            </dt>
                            <dd className="mt-0.5 text-xs text-fg">
                              {PROJECT_CATEGORY_LABELS[modalForm.projectType] ??
                                modalForm.projectType}
                            </dd>
                          </div>
                        </dl>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <span
                            className={cn(
                              "inline-flex items-center border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
                              modalForm.visibility === "private"
                                ? "border-attention-fg/40 text-attention-fg"
                                : "border-success-fg/40 text-success-fg"
                            )}
                          >
                            {modalForm.visibility === "private" ? "Private" : "Public"}
                          </span>
                          {modalForm.visibility === "private" && (
                            <span className="font-mono text-xs font-semibold text-fg">
                              R$ {modalForm.price.trim() || "0.00"}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6 sm:px-8 space-y-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Presentation & release
                          </span>
                          <button
                            type="button"
                            onClick={() => goToStep(3)}
                            className="text-xs font-medium text-accent hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Website preview URL
                            </dt>
                            <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                              {modalForm.previewUrl.trim() || "Not provided"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Cover image
                            </dt>
                            <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                              {modalForm.coverImage.trim() || "Not provided"}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Tags
                            </dt>
                            <dd className="mt-1 flex flex-wrap gap-1.5">
                              {modalForm.tags
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean).length > 0 ? (
                                modalForm.tags
                                  .split(",")
                                  .map((t) => t.trim())
                                  .filter(Boolean)
                                  .map((tag) => (
                                    <span
                                      key={tag}
                                      className="border border-border-muted bg-canvas-inset px-2 py-0.5 font-mono text-[11px] text-fg-muted"
                                    >
                                      {tag}
                                    </span>
                                  ))
                              ) : (
                                <span className="text-xs text-fg-subtle">None</span>
                              )}
                            </dd>
                          </div>
                          {modalForm.releaseNotes.trim() && (
                            <div className="sm:col-span-2">
                              <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                                Release notes
                              </dt>
                              <dd className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                                {modalForm.releaseNotes.trim()}
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    </div>
                  )}
                    </>
                  )}
                </div>
              </div>

              {/* Fixed Modal Footer — same height as navbar, only 2 actions at bottom right */}
              <footer className="absolute inset-x-0 bottom-0 z-10 flex h-16 items-center justify-end gap-3 border-t border-border-muted bg-panel px-6">
                {publishPhase !== "idle" ? (
                  <button
                    type="button"
                    disabled
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-none px-5 text-xs font-semibold text-white",
                      publishPhase === "success"
                        ? "bg-success-fg"
                        : "bg-accent-emphasis/80 cursor-not-allowed"
                    )}
                  >
                    {publishPhase === "success" ? (
                      <>
                        <Octicon name="check" className="h-3.5 w-3.5" />
                        Concluído
                      </>
                    ) : projectModal.mode === "edit" ? (
                      "Salvando..."
                    ) : (
                      "Publicando..."
                    )}
                  </button>
                ) : (
                  <>
                    {wizardStep === 0 ? (
                      <button
                        type="button"
                        onClick={() => setProjectModal(null)}
                        className="inline-flex h-9 items-center rounded-none border border-border bg-transparent px-4 text-xs font-semibold text-fg-muted transition-colors hover:border-border-emphasis hover:bg-panel-hover hover:text-fg cursor-pointer"
                      >
                        Cancelar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goToStep(wizardStep - 1)}
                        className="inline-flex h-9 items-center rounded-none border border-border bg-transparent px-4 text-xs font-semibold text-fg-muted transition-colors hover:border-border-emphasis hover:bg-panel-hover hover:text-fg cursor-pointer"
                      >
                        Voltar
                      </button>
                    )}

                    {wizardStep < WIZARD_STEPS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToStep(wizardStep + 1)}
                        className="inline-flex h-9 items-center rounded-none bg-accent-emphasis px-5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                      >
                        Próximo
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center rounded-none bg-accent-emphasis px-5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                      >
                        {projectModal.mode === "edit" ? "Salvar" : "Publicar"}
                      </button>
                    )}
                  </>
                )}
              </footer>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
