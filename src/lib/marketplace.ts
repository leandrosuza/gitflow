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

export interface MarketplaceComment {
  id: string;
  author: string;
  authorUsername: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  likes: number;
}

export interface MarketplaceBreakdownItem {
  code: string;
  title: string;
  meta: string;
  summary: string;
}

export interface MarketplaceDetailContent {
  breakdownTitle: string;
  breakdownItems: MarketplaceBreakdownItem[];
  markdown: string;
  specs: { label: string; value: string }[];
  toc: { id: string; label: string }[];
  initialComments: MarketplaceComment[];
}

export function getListingDetailContent(
  listing: MarketplaceListing
): MarketplaceDetailContent {
  const slug = listing.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const tagList = listing.tags.join(", ");

  if (listing.category === "course") {
    return {
      breakdownTitle: "Course Curriculum",
      breakdownItems: [
        {
          code: "MOD 01",
          title: "Core Architecture & Mental Models",
          meta: "4 lessons · 1h 45m",
          summary: `Foundational design patterns, environment setup, and real-world trade-offs behind ${listing.tags[0] ?? "modern engineering"}.`,
        },
        {
          code: "MOD 02",
          title: "Production Implementation Walkthrough",
          meta: "6 lessons · 3h 10m",
          summary: `Hands-on build using ${tagList} with full type safety, testing conventions, and modular code structure.`,
        },
        {
          code: "MOD 03",
          title: "Performance, Telemetry & Reliability",
          meta: "5 lessons · 2h 30m",
          summary:
            "Profiling bottlenecks, error handling under load, observability dashboards, and resilience patterns.",
        },
        {
          code: "MOD 04",
          title: "Deployment & Capstone Review",
          meta: "3 lessons · 1h 20m",
          summary:
            "Shipping to production, automated CI verification, and architecture review of the final capstone repository.",
        },
      ],
      markdown: `# Course Overview

**${listing.title}** is a practitioner-focused engineering curriculum designed by **${listing.author.name}** (${listing.author.role}). Every module combines concise architectural breakdowns with production-grade code repositories you can run locally.

## What You Will Build

- End-to-end reference implementation powered by **${tagList}**
- Automated verification suite and reproducible local development environment
- Production observability and debugging workflows used by senior teams

## Prerequisites & Setup

\`\`\`bash
git clone https://gitflow.dev/${listing.author.username}/${slug}.git
cd ${slug}
npm install && npm run dev
\`\`\`

## Learning Outcomes

- Reason clearly about trade-offs in **${listing.tags[0] ?? "system design"}**
- Apply battle-tested patterns directly in your team repositories
- Walk away with reusable starter templates and benchmark scripts`,
      specs: [
        { label: "Format", value: listing.highlight },
        { label: "Access", value: "Lifetime + Updates" },
        { label: "Level", value: "Intermediate – Senior" },
        { label: "Certificate", value: "Included" },
      ],
      toc: [
        { id: "breakdown", label: "Course Curriculum" },
        { id: "deliverables", label: "What's Included" },
        { id: "course-overview", label: "Course Overview" },
        { id: "what-you-will-build", label: "What You Will Build" },
        { id: "prerequisites-setup", label: "Prerequisites & Setup" },
        { id: "comments", label: "Reviews & Discussion" },
      ],
      initialComments: [
        {
          id: `${listing.id}-c1`,
          author: "Sarah Chen",
          authorUsername: "sarahchen",
          authorAvatar:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
          timestamp: "1 day ago",
          content:
            "The starter repository and profiling exercises saved our team days of guesswork. Easily one of the clearest technical courses on GitFlow.",
          likes: 14,
        },
        {
          id: `${listing.id}-c2`,
          author: "David Kim",
          authorUsername: "davidkim",
          authorAvatar:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
          timestamp: "3 days ago",
          content:
            "Concise modules with zero fluff. Loved how every concept maps straight to real production code.",
          likes: 9,
        },
      ],
    };
  }

  if (listing.category === "project") {
    return {
      breakdownTitle: "Repository Architecture",
      breakdownItems: [
        {
          code: "CORE",
          title: "Application Shell & Typed Domain Layer",
          meta: listing.tags[0] ?? "TypeScript",
          summary:
            "Clean separation between domain logic, validation schemas, and UI/API boundaries with strict TypeScript coverage.",
        },
        {
          code: "API",
          title: "Production Services & Integrations",
          meta: listing.tags[1] ?? "REST / RPC",
          summary:
            "Pre-wired authentication, rate-limiting, webhook verification, and structured error handling ready for deployment.",
        },
        {
          code: "TESTS",
          title: "CI Workflows & Automated Checks",
          meta: "Unit + E2E",
          summary:
            "GitHub Actions pipeline, lint gates, and reproducible seed fixtures included out of the box.",
        },
      ],
      markdown: `# About This Project

**${listing.title}** is a modular codebase maintained by **${listing.author.name}** (${listing.author.role}) so engineering teams can skip boilerplate and ship faster with confidence.

## Architecture & Stack

Built around **${tagList}**, the repository organizes each domain module cleanly with strict typing, environment templates, and zero hidden lock-in.

## Quick Start

\`\`\`bash
git clone https://gitflow.dev/${listing.author.username}/${slug}.git
cd ${slug}
cp .env.example .env
npm install
npm run dev
\`\`\`

## Key Technical Highlights

- Clean modular folder boundaries ready for team collaboration
- Preconfigured linting, type checking, and CI automation
- Documented configuration variables and deployment checklist`,
      specs: [
        { label: "Stack & License", value: listing.highlight },
        { label: "Source Access", value: "Full Git Repository" },
        { label: "Updates", value: "Included" },
        { label: "Support", value: "Creator Q&A" },
      ],
      toc: [
        { id: "breakdown", label: "Repository Architecture" },
        { id: "deliverables", label: "What's Included" },
        { id: "about-this-project", label: "About This Project" },
        { id: "architecture-stack", label: "Architecture & Stack" },
        { id: "quick-start", label: "Quick Start" },
        { id: "comments", label: "Reviews & Discussion" },
      ],
      initialComments: [
        {
          id: `${listing.id}-c1`,
          author: "Elena Rodriguez",
          authorUsername: "elenarod",
          authorAvatar:
            "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
          timestamp: "18 hours ago",
          content:
            "Cloned and deployed to staging in under an hour. The folder structure and CI scripts are super clean.",
          likes: 11,
        },
        {
          id: `${listing.id}-c2`,
          author: "Marcus Johnson",
          authorUsername: "marcusj",
          authorAvatar:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
          timestamp: "4 days ago",
          content:
            "Great attention to edge cases and error states. Saved our team at least two sprints of setup work.",
          likes: 7,
        },
      ],
    };
  }

  return {
    breakdownTitle: "Engagement Process",
    breakdownItems: [
      {
        code: "PHASE 1",
        title: "Discovery & Architecture Kickoff",
        meta: "Day 1",
        summary: `Async intake review of your repositories, telemetry, and goals across ${tagList}.`,
      },
      {
        code: "PHASE 2",
        title: "Hands-On Audit & Implementation",
        meta: listing.highlight,
        summary:
          "Deep technical execution with concrete findings, pull requests, and prioritized remediation steps.",
      },
      {
        code: "PHASE 3",
        title: "Walkthrough & Handoff",
        meta: "Final Delivery",
        summary:
          "Live engineering review session, written playbook, and follow-up verification after your team merges fixes.",
      },
    ],
    markdown: `# Service Overview

**${listing.title}** is delivered directly by **${listing.author.name}** (${listing.author.role}) for engineering teams needing focused senior execution without long recruiting cycles.

## Scope & Methodology

Every engagement is tailored around your production stack (**${tagList}**), focusing on measurable reliability, security, and developer velocity improvements.

## Kickoff Checklist

- Repository and environment read-only access or staging sandbox
- Primary engineering point of contact for async updates
- Clear target timeline and success metrics agreed on Day 1

## Deliverables & SLA

- Actionable written findings prioritized by impact and effort
- Ready-to-merge configuration or code patches where applicable
- Direct follow-up Q&A window after final handoff`,
    specs: [
      { label: "Turnaround", value: listing.highlight },
      { label: "Engagement", value: listing.billingUnit },
      { label: "Communication", value: "Async + Live Call" },
      { label: "Availability", value: "Open This Week" },
    ],
    toc: [
      { id: "breakdown", label: "Engagement Process" },
      { id: "deliverables", label: "What's Included" },
      { id: "service-overview", label: "Service Overview" },
      { id: "scope-methodology", label: "Scope & Methodology" },
      { id: "kickoff-checklist", label: "Kickoff Checklist" },
      { id: "comments", label: "Reviews & Discussion" },
    ],
    initialComments: [
      {
        id: `${listing.id}-c1`,
        author: "James Wilson",
        authorUsername: "jameswilson",
        authorAvatar:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
        timestamp: "2 days ago",
        content:
          "Clear, thorough, and immediately actionable. Our team resolved three major bottlenecks in the same week.",
          likes: 16,
      },
      {
        id: `${listing.id}-c2`,
        author: "Anna Williams",
        authorUsername: "annawilliams",
        authorAvatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
        timestamp: "6 days ago",
        content:
          "Communication was crisp from kickoff to handoff. Worth every dollar for the clarity alone.",
        likes: 8,
      },
    ],
  };
}

