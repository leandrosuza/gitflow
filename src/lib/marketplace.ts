import type { OcticonName } from "@/components/ui/octicon";

export type MarketplaceCategory = "course" | "project" | "service";

export type MarketplaceBillingUnit = "one-time" | "per hour" | "per sprint" | "free";

export interface MarketplaceAuthor {
  name: string;
  username: string;
  avatar: string;
  role: string;
}

export interface MarketplaceListing {
  id: string;
  category: MarketplaceCategory;
  title: string;
  description: string;
  price: number;
  billingUnit: MarketplaceBillingUnit;
  highlight: string;
  tags: string[];
  deliverables: string[];
  rating: number;
  reviewsCount: number;
  salesCount: number;
  publishedAt: string;
  coverImage?: string;
  author: MarketplaceAuthor;
  isOwn?: boolean;
}

export interface MarketplaceFormState {
  category: MarketplaceCategory;
  title: string;
  description: string;
  price: string;
  billingUnit: MarketplaceBillingUnit;
  highlight: string;
  tags: string;
  deliverables: string;
  coverImage: string;
}

export const CATEGORY_META: Record<
  MarketplaceCategory,
  {
    label: string;
    pluralLabel: string;
    icon: OcticonName;
    tone: "accent" | "done" | "success";
    actionLabel: string;
    acquiredLabel: string;
    highlightPlaceholder: string;
    highlightLabel: string;
  }
> = {
  course: {
    label: "Course",
    pluralLabel: "Courses",
    icon: "book",
    tone: "accent",
    actionLabel: "Enroll Now",
    acquiredLabel: "Enrolled",
    highlightPlaceholder: "e.g., 24 lessons · 11h video",
    highlightLabel: "Curriculum & Duration",
  },
  project: {
    label: "Project",
    pluralLabel: "Projects",
    icon: "repo",
    tone: "done",
    actionLabel: "Get Source",
    acquiredLabel: "Purchased",
    highlightPlaceholder: "e.g., Next.js 16 · MIT License",
    highlightLabel: "Stack & License",
  },
  service: {
    label: "Service",
    pluralLabel: "Services",
    icon: "briefcase",
    tone: "success",
    actionLabel: "Book Service",
    acquiredLabel: "Requested",
    highlightPlaceholder: "e.g., 3-day turnaround",
    highlightLabel: "Delivery & Scope",
  },
};

export const INITIAL_MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  {
    id: "mkt-1",
    category: "course",
    title: "Distributed Systems in Go: From RPC to Consensus",
    description:
      "Hands-on engineering course covering Raft consensus, gRPC streaming, circuit breakers, and production observability.",
    price: 89,
    billingUnit: "one-time",
    highlight: "32 lessons · 14h video",
    tags: ["Go", "gRPC", "Distributed Systems", "Raft"],
    deliverables: [
      "32 HD video modules with architecture diagrams",
      "Full Go starter & reference repository",
      "Load testing harness with Prometheus dashboards",
      "Lifetime updates and Q&A discussion access",
    ],
    rating: 4.9,
    reviewsCount: 184,
    salesCount: 940,
    publishedAt: "2 days ago",
    coverImage:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=450&fit=crop",
    author: {
      name: "Marcus Johnson",
      username: "marcusj",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
      role: "Staff Backend Engineer",
    },
  },
  {
    id: "mkt-2",
    category: "project",
    title: "SaaS Multi-Tenant Billing & RBAC Starter Kit",
    description:
      "Production-ready TypeScript monorepo with organization workspaces, fine-grained permissions, audit logs, and Stripe webhooks.",
    price: 149,
    billingUnit: "one-time",
    highlight: "Next.js · Prisma · MIT",
    tags: ["TypeScript", "Next.js", "PostgreSQL", "Stripe"],
    deliverables: [
      "Complete Next.js App Router + API backend",
      "Role-based access control & team invite flow",
      "Idempotent billing webhook processor",
      "End-to-end Playwright test suite",
    ],
    rating: 4.8,
    reviewsCount: 96,
    salesCount: 412,
    publishedAt: "4 days ago",
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=450&fit=crop",
    author: {
      name: "Sarah Chen",
      username: "sarahchen",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
      role: "Full-Stack Architect",
    },
  },
  {
    id: "mkt-3",
    category: "service",
    title: "Kubernetes & CI/CD Infrastructure Audit",
    description:
      "Deep review of your cluster security, autoscaling policies, deployment pipelines, and cloud cost bottlenecks with actionable remediation.",
    price: 160,
    billingUnit: "per hour",
    highlight: "48h written report",
    tags: ["Kubernetes", "Terraform", "GitHub Actions", "AWS"],
    deliverables: [
      "Full IAM, pod security, and network policy audit",
      "CI/CD build speed optimization checklist",
      "Cloud cost breakdown & right-sizing plan",
      "60-minute walkthrough call with your team",
    ],
    rating: 5.0,
    reviewsCount: 47,
    salesCount: 83,
    publishedAt: "1 day ago",
    author: {
      name: "Elena Rodriguez",
      username: "elenarod",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
      role: "Principal DevOps Engineer",
    },
  },
  {
    id: "mkt-4",
    category: "course",
    title: "React Rendering Internals & Zero-Jank UI Motion",
    description:
      "Master React Fiber scheduling, GPU-composited animations, virtualization, and eliminating layout thrashing in complex dashboards.",
    price: 0,
    billingUnit: "free",
    highlight: "12 lessons · 4.5h video",
    tags: ["React", "TypeScript", "Performance", "CSS"],
    deliverables: [
      "12 interactive code-along modules",
      "Chrome DevTools flamegraph profiling workbook",
      "Accessible motion component primitives",
    ],
    rating: 4.9,
    reviewsCount: 312,
    salesCount: 2480,
    publishedAt: "5 days ago",
    coverImage:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=450&fit=crop",
    author: {
      name: "Anna Williams",
      username: "annawilliams",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
      role: "Design Systems Lead",
    },
  },
  {
    id: "mkt-5",
    category: "project",
    title: "Real-Time Collaborative Canvas & CRDT Engine",
    description:
      "Embeddable multiplayer whiteboard core built with Yjs, WebSockets, vector snapping, and offline conflict resolution.",
    price: 199,
    billingUnit: "one-time",
    highlight: "React · Yjs · Commercial",
    tags: ["WebSockets", "CRDT", "Canvas", "TypeScript"],
    deliverables: [
      "Multiplayer presence & live cursor sync package",
      "Undo/redo stack across concurrent editors",
      "SVG & PNG lossless export pipeline",
    ],
    rating: 4.7,
    reviewsCount: 53,
    salesCount: 165,
    publishedAt: "1 week ago",
    author: {
      name: "David Kim",
      username: "davidkim",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
      role: "Realtime Systems Engineer",
    },
  },
  {
    id: "mkt-6",
    category: "service",
    title: "Application Security & API Penetration Test",
    description:
      "Manual OWASP API Top 10 testing, auth bypass verification, and dependency hardening sprint before your production launch.",
    price: 950,
    billingUnit: "per sprint",
    highlight: "5-day security sprint",
    tags: ["Security", "OWASP", "Auth", "PenTesting"],
    deliverables: [
      "Manual exploitation report with severity ratings",
      "PoC reproduction scripts for every finding",
      "Retest verification after patches are merged",
    ],
    rating: 4.9,
    reviewsCount: 64,
    salesCount: 118,
    publishedAt: "3 days ago",
    coverImage:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=450&fit=crop",
    author: {
      name: "Maria Garcia",
      username: "mariagarcia",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
      role: "Security Researcher",
    },
  },
  {
    id: "mkt-7",
    category: "course",
    title: "LLM Evaluation & Production RAG Pipelines",
    description:
      "Design deterministic eval suites, hybrid vector + BM25 retrieval, structured outputs, and latency budgets for real AI products.",
    price: 119,
    billingUnit: "one-time",
    highlight: "20 lessons · 9h video",
    tags: ["Python", "RAG", "Evals", "PostgreSQL"],
    deliverables: [
      "Benchmark datasets and automated eval runner",
      "Hybrid pgvector + full-text search templates",
      "Cost & latency telemetry patterns",
    ],
    rating: 4.8,
    reviewsCount: 139,
    salesCount: 620,
    publishedAt: "6 days ago",
    author: {
      name: "James Wilson",
      username: "jameswilson",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
      role: "ML Systems Engineer",
    },
  },
  {
    id: "mkt-8",
    category: "project",
    title: "CLI Telemetry & Release Automation Toolkit",
    description:
      "Open-source inspired Rust CLI scaffolding with interactive prompts, cross-platform binaries, and semantic changelog generation.",
    price: 0,
    billingUnit: "free",
    highlight: "Rust · Apache-2.0",
    tags: ["Rust", "CLI", "GitHub Actions", "Tooling"],
    deliverables: [
      "Cross-compile release workflow for macOS, Linux, Windows",
      "Structured JSON + TTY progress output layer",
      "Zero-dependency config loader",
    ],
    rating: 4.9,
    reviewsCount: 208,
    salesCount: 1840,
    publishedAt: "1 week ago",
    author: {
      name: "Marcus Johnson",
      username: "marcusj",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
      role: "Staff Backend Engineer",
    },
  },
  {
    id: "mkt-9",
    category: "service",
    title: "Design System & Tailwind v4 Migration",
    description:
      "Audit fragmented UI primitives and ship a cohesive, token-driven component library with Storybook documentation and keyboard accessibility.",
    price: 1200,
    billingUnit: "per sprint",
    highlight: "1-week UI refactor",
    tags: ["Tailwind CSS", "React", "A11y", "Design Tokens"],
    deliverables: [
      "Unified color, spacing, and typography token scale",
      "20+ accessible headless-backed UI primitives",
      "Zero-regression visual checklist",
    ],
    rating: 4.9,
    reviewsCount: 41,
    salesCount: 74,
    publishedAt: "2 weeks ago",
    coverImage:
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&h=450&fit=crop",
    author: {
      name: "Anna Williams",
      username: "annawilliams",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
      role: "Design Systems Lead",
    },
  },
  {
    id: "mkt-10",
    category: "project",
    title: "Multi-Region Edge API Gateway & Rate Limiter",
    description:
      "Production-tested TypeScript & Redis token-bucket gateway with API key rotation, usage metering, and OpenAPI schema validation.",
    price: 129,
    billingUnit: "one-time",
    highlight: "TypeScript · Redis · MIT",
    tags: ["Redis", "API Gateway", "Edge", "TypeScript"],
    deliverables: [
      "Sliding-window & token-bucket rate limiter middleware",
      "Developer portal for API key issuance and quotas",
      "Prometheus metrics & Grafana dashboard JSON",
    ],
    rating: 4.9,
    reviewsCount: 72,
    salesCount: 289,
    publishedAt: "4 days ago",
    coverImage:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=450&fit=crop",
    author: {
      name: "Elena Rodriguez",
      username: "elenarod",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
      role: "Principal DevOps Engineer",
    },
  },
  {
    id: "mkt-11",
    category: "course",
    title: "PostgreSQL Indexing, Query Plans & High-Throughput Tuning",
    description:
      "Learn EXPLAIN ANALYZE diagnostics, partial and GIN indexes, lock contention debugging, and zero-downtime schema migrations.",
    price: 75,
    billingUnit: "one-time",
    highlight: "18 lessons · 7.5h video",
    tags: ["PostgreSQL", "SQL", "Database", "Performance"],
    deliverables: [
      "18 deep-dive query plan optimization lessons",
      "10M-row benchmark sandbox Docker setup",
      "Production migration safety playbook",
    ],
    rating: 4.9,
    reviewsCount: 158,
    salesCount: 790,
    publishedAt: "1 week ago",
    author: {
      name: "Sarah Chen",
      username: "sarahchen",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
      role: "Full-Stack Architect",
    },
  },
  {
    id: "mkt-12",
    category: "service",
    title: "Database Bottleneck & Slow Query Remediation",
    description:
      "Hands-on profiling of production PostgreSQL workloads to cut p95 latency, eliminate deadlocks, and tune connection pooling.",
    price: 180,
    billingUnit: "per hour",
    highlight: "72h performance fix",
    tags: ["PostgreSQL", "PgBouncer", "Performance", "Backend"],
    deliverables: [
      "Top-20 slow query rewrite & index PRs",
      "PgBouncer & connection pool sizing configuration",
      "Before/after latency benchmark verification",
    ],
    rating: 5.0,
    reviewsCount: 39,
    salesCount: 64,
    publishedAt: "5 days ago",
    author: {
      name: "Marcus Johnson",
      username: "marcusj",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
      role: "Staff Backend Engineer",
    },
  },
];

export function formatMarketplacePrice(
  price: number,
  billingUnit: MarketplaceBillingUnit
): string {
  if (billingUnit === "free" || price <= 0) return "Free";

  const formatted = `$${price.toLocaleString("en-US")}`;
  if (billingUnit === "per hour") return `${formatted}/hr`;
  if (billingUnit === "per sprint") return `${formatted}/sprint`;
  return formatted;
}
