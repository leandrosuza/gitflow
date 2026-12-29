export type ProjectType = "web" | "mobile" | "desktop" | "api" | "library" | "other";
export type ProjectVisibility = "public" | "private";
export type ProjectCategory = "published" | "github";
export type VisibilityFilter = "all" | "public" | "private";

export interface PublishedProject {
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
  type?: ProjectType;
  visibility?: ProjectVisibility;
  price?: number;
  previewFiles?: string[];
  hiddenLines?: Record<string, number[]>;
}

export interface GitHubRepo {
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
  files?: string[];
}

export type ProjectModalState =
  | { mode: "edit"; project: PublishedProject }
  | { mode: "publish"; repo: GitHubRepo };

export interface ProjectModalForm {
  name: string;
  description: string;
  language: string;
  branch: string;
  visibility: ProjectVisibility;
  price: string;
  projectType: string;
  deploymentUrl: string;
  previewUrl: string;
  coverImage: string;
  license: string;
  tags: string;
  releaseNotes: string;
  previewFiles: string[];
  hiddenLines: Record<string, number[]>;
}

export const DEFAULT_PREVIEW_PATHS = [
  "README.md",
  "package.json",
  "src/index.ts",
  "src/components/App.tsx",
];

export const WIZARD_STEPS = [
  { id: "general", label: "General information" },
  { id: "stack", label: "Repository & stack" },
  { id: "preview-files", label: "Preview files" },
  { id: "presentation", label: "Presentation & release" },
  { id: "review", label: "Review" },
] as const;

export const PROJECT_CATEGORY_LABELS: Record<string, string> = {
  web: "Web Application",
  mobile: "Mobile App",
  api: "API / Backend",
  library: "Library / SDK",
  cli: "CLI Tool",
  other: "Other",
};

export const PUBLISH_STAGES = {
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

export const MATRIX_DELAYS_MS = [0, 110, 220, 110, 220, 330, 220, 330, 440];
export const PUBLISH_DURATION_MS = 3800;
export const PUBLISH_SUCCESS_HOLD_MS = 850;

export const INITIAL_PUBLISHED: PublishedProject[] = [
  {
    id: "pub-1",
    owner: "dev",
    name: "react-architecture",
    description:
      "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
    type: "web",
    visibility: "public",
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
    type: "library",
    visibility: "public",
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
    type: "library",
    visibility: "public",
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
    type: "api",
    visibility: "public",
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

export const INITIAL_GITHUB_REPOS: GitHubRepo[] = [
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
    files: ["src/main.rs", "Cargo.toml", "README.md", "src/cli.rs", "src/config.rs"],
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
    files: ["src/index.ts", "src/probe.ts", "src/metrics.ts", "package.json", "README.md"],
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
    files: ["gateway/index.ts", "gateway/router.ts", "gateway/cache.ts", "schema.graphql", "README.md"],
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
    files: ["charts/deployment.yaml", "charts/service.yaml", "charts/ingress.yaml", "README.md"],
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
