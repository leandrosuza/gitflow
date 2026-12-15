export type ProjectType = "web" | "mobile" | "desktop" | "api" | "library" | "other";
export type ProjectVisibility = "public" | "private";
export type ProjectCategory = "published" | "github";
export type VisibilityFilter = "all" | "public" | "private";

export interface PublishedProject {
  id: string;
  name: string;
  displayName: string;
  description: string;
  type: ProjectType;
  visibility: ProjectVisibility;
  price?: number;
  owner: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  issues: number;
  pullRequests: number;
  branch: string;
  publishedAt: string;
  deploymentUrl: string;
  coverImage?: string;
  attachments?: string[];
  repoId?: string;
  accessibleFiles?: string[];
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

export const INITIAL_PUBLISHED: PublishedProject[] = [
  {
    id: "pub-1",
    name: "react-architecture",
    displayName: "React Architecture",
    description:
      "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
    type: "web",
    visibility: "public",
    owner: "dev",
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
    name: "ai-toolkit",
    displayName: "AI Toolkit",
    description:
      "Composable utilities for embeddings, batch evaluation pipelines, and structured inference logging.",
    type: "library",
    visibility: "public",
    owner: "dev",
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
    name: "design-system",
    displayName: "Design System",
    description:
      "Accessible component primitives built on Tailwind v4 tokens with zero-runtime CSS variables.",
    type: "library",
    visibility: "public",
    owner: "dev",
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
    name: "microservices-patterns",
    displayName: "Microservices Patterns",
    description:
      "Production-ready Go patterns for distributed tracing, circuit breakers, and graceful shutdown.",
    type: "api",
    visibility: "public",
    owner: "dev",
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
  {
    id: "pub-5",
    name: "ecommerce-core",
    displayName: "E-commerce Core",
    description:
      "Monorepo with storefront, admin dashboard, and payment integration using Stripe + Next.js.",
    type: "web",
    visibility: "private",
    price: 49.99,
    owner: "dev",
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 856,
    forks: 123,
    issues: 12,
    pullRequests: 5,
    branch: "main",
    publishedAt: "Published 3d ago",
    deploymentUrl: "gitflow.dev/dev/ecommerce-core",
    coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80",
  },
  {
    id: "pub-6",
    name: "fintech-api",
    displayName: "Fintech API",
    description:
      "RESTful API for financial transactions with OAuth2, rate limiting, and audit logging.",
    type: "api",
    visibility: "private",
    price: 79.99,
    owner: "dev",
    language: "Python",
    languageColor: "#3572a5",
    stars: 1245,
    forks: 187,
    issues: 8,
    pullRequests: 3,
    branch: "main",
    publishedAt: "Published 1w ago",
    deploymentUrl: "gitflow.dev/dev/fintech-api",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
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
    name: "react-query-cache",
    description:
      "Advanced caching strategies for React Query with stale-while-revalidate and prefetch hooks.",
    isPrivate: false,
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 789,
    forks: 134,
    openIssues: 11,
    openPullRequests: 4,
    defaultBranch: "main",
    license: "MIT",
    updatedAt: "Updated 6h ago",
    publishedOnGitFlow: false,
    files: ["src/cache.ts", "src/hooks.ts", "src/utils.ts", "package.json", "README.md"],
  },
];

export const PROJECT_TYPES: ProjectType[] = ["web", "mobile", "desktop", "api", "library", "other"];
