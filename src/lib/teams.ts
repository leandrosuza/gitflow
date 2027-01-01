export interface TeamMember {
  id: string;
  name: string;
  username: string;
  avatar: string;
  role: "Lead" | "Core Member" | "Member";
  joinedAt: string;
}

export interface TeamProject {
  id: string;
  name: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  issues: number;
  pullRequests: number;
  coverImage?: string;
  owner?: string;
}

export interface TeamActivity {
  id: string;
  type: "project" | "member" | "update";
  user: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface TeamDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  mission: string;
  avatar: string;
  coverImage: string;
  location: string;
  website?: string;
  createdAt: string;
  members: number;
  projects: number;
  xp: number;
  isMember: boolean;
  isAdmin?: boolean;
  topics: string[];
  teamMembers: TeamMember[];
  teamProjects: TeamProject[];
  activities: TeamActivity[];
}

const SHARED_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    role: "Lead",
    joinedAt: "Jan 2023",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    role: "Core Member",
    joinedAt: "Feb 2023",
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    role: "Core Member",
    joinedAt: "Mar 2023",
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    role: "Member",
    joinedAt: "Apr 2023",
  },
  {
    id: "5",
    name: "Anna Williams",
    username: "annawilliams",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    role: "Member",
    joinedAt: "May 2023",
  },
];

export const TEAMS_DATA: TeamDetail[] = [
  {
    id: "team-1",
    name: "React Architecture",
    slug: "react-architecture",
    description:
      "Building the future of React applications with modular architecture patterns and best practices.",
    mission:
      "We maintain open-source blueprints, performance benchmarks, and typed Server Action patterns to help engineering teams ship resilient React 19 and Next.js applications.",
    avatar: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
    location: "San Francisco, CA",
    website: "https://reactarchitecture.dev",
    createdAt: "January 2023",
    members: 1240,
    projects: 45,
    xp: 62400,
    isMember: false,
    topics: ["React 19", "Next.js", "TypeScript", "Server Actions", "Performance"],
    teamMembers: SHARED_MEMBERS,
    teamProjects: [
      {
        id: "proj-1",
        name: "react-architecture",
        description:
          "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 1240,
        forks: 234,
        issues: 18,
        pullRequests: 7,
        coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
      },
      {
        id: "proj-2",
        name: "react-performance-toolkit",
        description:
          "Performance monitoring and profiling utilities for React applications with real-time render telemetry.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 892,
        forks: 156,
        issues: 12,
        pullRequests: 5,
        coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
      },
      {
        id: "proj-3",
        name: "react-state-management",
        description:
          "Lightweight state management solution for React with hooks-based API and devtools integration.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 2341,
        forks: 412,
        issues: 24,
        pullRequests: 11,
        coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "sarahchen",
        action: "published release v2.4.0 on",
        target: "react-performance-toolkit",
        timestamp: "2 hours ago",
      },
      {
        id: "2",
        type: "member",
        user: "davidkim",
        action: "joined",
        target: "React Architecture",
        timestamp: "5 hours ago",
      },
      {
        id: "3",
        type: "update",
        user: "marcusj",
        action: "merged PR #148 in",
        target: "react-architecture",
        timestamp: "1 day ago",
      },
      {
        id: "4",
        type: "project",
        user: "elenarod",
        action: "opened RFC for",
        target: "react-state-management",
        timestamp: "2 days ago",
      },
    ],
  },
  {
    id: "team-2",
    name: "AI Toolkit Collective",
    slug: "ai-toolkit",
    description:
      "Open source community focused on building composable AI utilities for embeddings and evaluation pipelines.",
    mission:
      "Building transparent, deterministic tooling for batch model evaluations, structured outputs, and low-latency embedding retrieval.",
    avatar: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
    location: "Remote",
    website: "https://aitoolkit.org",
    createdAt: "March 2023",
    members: 892,
    projects: 23,
    xp: 3200,
    isMember: true,
    isAdmin: true,
    topics: ["Python", "Embeddings", "Evaluation", "Inference", "TypeScript"],
    teamMembers: [SHARED_MEMBERS[1], SHARED_MEMBERS[0], SHARED_MEMBERS[3], SHARED_MEMBERS[4]],
    teamProjects: [
      {
        id: "pub-2",
        name: "ai-toolkit",
        description:
          "Composable utilities for embeddings, batch evaluation pipelines, and structured inference logging.",
        language: "Python",
        languageColor: "#3572a5",
        stars: 892,
        forks: 156,
        issues: 9,
        pullRequests: 4,
        coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
      },
      {
        id: "ai-eval-runner",
        name: "eval-harness",
        description: "Deterministic regression testing CLI for prompts, retrieval, and latency budgets.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 645,
        forks: 82,
        issues: 6,
        pullRequests: 3,
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "marcusj",
        action: "updated evaluation runner in",
        target: "ai-toolkit",
        timestamp: "3 hours ago",
      },
      {
        id: "2",
        type: "project",
        user: "sarahchen",
        action: "published",
        target: "eval-harness",
        timestamp: "1 day ago",
      },
    ],
  },
  {
    id: "team-3",
    name: "Design Systems Lab",
    slug: "design-systems",
    description:
      "Creating accessible component primitives and design tokens for modern web applications.",
    mission:
      "Advancing accessible keyboard navigation, contrast-safe dark theme token systems, and zero-runtime CSS component primitives.",
    avatar: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=1200&q=80",
    location: "Berlin, Germany",
    website: "https://designsystems.dev",
    createdAt: "November 2022",
    members: 2341,
    projects: 67,
    xp: 31500,
    isMember: false,
    topics: ["Design Tokens", "Accessibility", "Tailwind v4", "CSS", "Figma"],
    teamMembers: [SHARED_MEMBERS[4], SHARED_MEMBERS[0], SHARED_MEMBERS[2]],
    teamProjects: [
      {
        id: "pub-3",
        name: "design-system",
        description:
          "Accessible component primitives built on Tailwind v4 tokens with zero-runtime CSS variables.",
        language: "CSS",
        languageColor: "#563d7c",
        stars: 2341,
        forks: 412,
        issues: 32,
        pullRequests: 11,
        coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "annawilliams",
        action: "refined WCAG focus ring tokens in",
        target: "design-system",
        timestamp: "4 hours ago",
      },
    ],
  },
  {
    id: "team-4",
    name: "Micropatterns Group",
    slug: "micropatterns",
    description:
      "Production-ready patterns for distributed systems, circuit breakers, and graceful shutdown.",
    mission:
      "Documenting and shipping battle-tested Go and Rust service templates for fault-tolerant distributed backends.",
    avatar: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80",
    location: "London, UK",
    website: "https://micropatterns.io",
    createdAt: "February 2023",
    members: 1567,
    projects: 34,
    xp: 12400,
    isMember: false,
    topics: ["Go", "gRPC", "Distributed Tracing", "Circuit Breakers", "Observability"],
    teamMembers: [SHARED_MEMBERS[1], SHARED_MEMBERS[2], SHARED_MEMBERS[3]],
    teamProjects: [
      {
        id: "pub-4",
        name: "microservices-patterns",
        description:
          "Production-ready Go patterns for distributed tracing, circuit breakers, and graceful shutdown.",
        language: "Go",
        languageColor: "#00add8",
        stars: 1567,
        forks: 289,
        issues: 24,
        pullRequests: 9,
        coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "marcusj",
        action: "added OpenTelemetry exporter to",
        target: "microservices-patterns",
        timestamp: "6 hours ago",
      },
    ],
  },
  {
    id: "team-5",
    name: "Cloud Native Devs",
    slug: "cloud-native",
    description:
      "Kubernetes, Docker, and cloud infrastructure automation enthusiasts building scalable solutions.",
    mission:
      "Helping platform engineers standardize GitOps workflows, zero-downtime canary rollouts, and container security.",
    avatar: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=1200&q=80",
    location: "Remote",
    website: "https://cloudnative.dev",
    createdAt: "September 2022",
    members: 3420,
    projects: 89,
    xp: 42800,
    isMember: true,
    topics: ["Kubernetes", "Helm", "Docker", "Terraform", "GitOps"],
    teamMembers: [SHARED_MEMBERS[2], SHARED_MEMBERS[1], SHARED_MEMBERS[0], SHARED_MEMBERS[3]],
    teamProjects: [
      {
        id: "gh-4",
        name: "k8s-zero-downtime",
        description:
          "Helm charts and progressive canary rollout manifests with automated readiness verification.",
        language: "Go",
        languageColor: "#00add8",
        stars: 642,
        forks: 87,
        issues: 7,
        pullRequests: 3,
        coverImage: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "elenarod",
        action: "tagged v1.9.2 on",
        target: "k8s-zero-downtime",
        timestamp: "3 hours ago",
      },
    ],
  },
  {
    id: "team-6",
    name: "Frontend Masters",
    slug: "frontend-masters",
    description:
      "Frontend developers sharing knowledge about React, Vue, Angular, and modern CSS frameworks.",
    mission:
      "A collaborative guild of UI engineers crafting accessible, fast, and maintainable web interfaces.",
    avatar: "https://images.unsplash.com/photo-1634017839464-5c339bbe3c35?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1634017839464-5c339bbe3c35?w=1200&q=80",
    location: "Remote",
    website: "https://frontendmasters.io",
    createdAt: "June 2022",
    members: 5678,
    projects: 156,
    xp: 78500,
    isMember: false,
    topics: ["JavaScript", "TypeScript", "CSS", "Web Performance", "Testing"],
    teamMembers: SHARED_MEMBERS,
    teamProjects: [
      {
        id: "proj-1",
        name: "modern-css-architecture",
        description: "Practical guide and starter kit for layered CSS tokens and container queries.",
        language: "CSS",
        languageColor: "#563d7c",
        stars: 1840,
        forks: 295,
        issues: 14,
        pullRequests: 6,
      },
    ],
    activities: [
      {
        id: "1",
        type: "member",
        user: "annawilliams",
        action: "hosted CSS workshop in",
        target: "Frontend Masters",
        timestamp: "1 day ago",
      },
    ],
  },
  {
    id: "team-7",
    name: "Core Runtime Guild",
    slug: "core-runtime",
    description:
      "Engineers building high-throughput JavaScript runtimes, bundlers, and incremental compilers.",
    mission:
      "Improving startup speed, memory safety, and developer tooling reliability across modern JS/TS runtime environments.",
    avatar: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1200&q=80",
    location: "Seattle, WA",
    website: "https://coreruntime.dev",
    createdAt: "April 2022",
    members: 2980,
    projects: 74,
    xp: 54900,
    isMember: false,
    topics: ["Compilers", "TypeScript", "Bundlers", "WASM", "Benchmarks"],
    teamMembers: SHARED_MEMBERS.slice(0, 4),
    teamProjects: [
      {
        id: "proj-runtime-1",
        name: "turbo-ast-core",
        description: "Parallel AST transformer with zero-copy source maps for large monorepos.",
        language: "Rust",
        languageColor: "#dea584",
        stars: 2150,
        forks: 304,
        issues: 19,
        pullRequests: 8,
        coverImage: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "marcusj",
        action: "cut release v3.1.0 of",
        target: "turbo-ast-core",
        timestamp: "5 hours ago",
      },
    ],
  },
  {
    id: "team-8",
    name: "Security Engineering",
    slug: "security-engineering",
    description:
      "Application security specialists maintaining open-source scanners, SBOM pipelines, and threat models.",
    mission:
      "Making supply-chain verification, dependency auditing, and secure defaults effortless for every repository.",
    avatar: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80",
    location: "Toronto, Canada",
    website: "https://seceng.io",
    createdAt: "January 2022",
    members: 4120,
    projects: 93,
    xp: 86200,
    isMember: true,
    isAdmin: true,
    topics: ["AppSec", "SBOM", "Zero Trust", "Cryptography", "Audits"],
    teamMembers: SHARED_MEMBERS,
    teamProjects: [
      {
        id: "proj-sec-1",
        name: "dep-shield-cli",
        description: "Automated dependency attestation and policy enforcement for CI pipelines.",
        language: "Go",
        languageColor: "#00add8",
        stars: 3420,
        forks: 410,
        issues: 11,
        pullRequests: 6,
        coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "elenarod",
        action: "published CVE ruleset in",
        target: "dep-shield-cli",
        timestamp: "4 hours ago",
      },
    ],
  },
  {
    id: "team-9",
    name: "Data Platform Crew",
    slug: "data-platform",
    description:
      "Building real-time streaming pipelines, lakehouse connectors, and SQL governance tools.",
    mission:
      "Empowering analytics and product teams with reliable, observable, and schema-versioned data infrastructure.",
    avatar: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
    location: "Austin, TX",
    website: "https://dataplatform.dev",
    createdAt: "July 2023",
    members: 1410,
    projects: 38,
    xp: 27400,
    isMember: false,
    topics: ["SQL", "Kafka", "Parquet", "dbt", "Observability"],
    teamMembers: SHARED_MEMBERS.slice(1, 5),
    teamProjects: [
      {
        id: "proj-data-1",
        name: "stream-lineage",
        description: "Column-level lineage tracker for Kafka and warehouse transformation jobs.",
        language: "Python",
        languageColor: "#3572a5",
        stars: 980,
        forks: 142,
        issues: 15,
        pullRequests: 4,
        coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "sarahchen",
        action: "added Iceberg adapter to",
        target: "stream-lineage",
        timestamp: "7 hours ago",
      },
    ],
  },
  {
    id: "team-10",
    name: "Mobile Craft Studio",
    slug: "mobile-craft",
    description:
      "Cross-platform engineers sharing fluid gesture primitives, offline sync engines, and native bridges.",
    mission:
      "Delivering crisp 120fps mobile experiences with shared TypeScript logic and native platform polish.",
    avatar: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
    location: "Sao Paulo, Brazil",
    website: "https://mobilecraft.studio",
    createdAt: "May 2023",
    members: 1895,
    projects: 52,
    xp: 38100,
    isMember: true,
    isAdmin: true,
    topics: ["React Native", "Swift", "Kotlin", "Offline-First", "Animations"],
    teamMembers: [SHARED_MEMBERS[3], SHARED_MEMBERS[4], SHARED_MEMBERS[0]],
    teamProjects: [
      {
        id: "proj-mob-1",
        name: "sync-sqlite-kit",
        description: "Conflict-free offline storage adapter for React Native and Expo apps.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 1410,
        forks: 198,
        issues: 13,
        pullRequests: 5,
        coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "davidkim",
        action: "shipped background sync queue on",
        target: "sync-sqlite-kit",
        timestamp: "1 day ago",
      },
    ],
  },
  {
    id: "team-11",
    name: "DevOps Automation",
    slug: "devops-automation",
    description:
      "Practitioners automating build pipelines, preview environments, and infrastructure drift checks.",
    mission:
      "Reducing deployment friction through reusable CI templates and transparent release automation.",
    avatar: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=1200&q=80",
    location: "Remote",
    website: "https://devopsauto.dev",
    createdAt: "October 2023",
    members: 740,
    projects: 19,
    xp: 8600,
    isMember: false,
    topics: ["GitHub Actions", "Terraform", "Docker", "CI/CD", "Monitoring"],
    teamMembers: [SHARED_MEMBERS[2], SHARED_MEMBERS[1]],
    teamProjects: [
      {
        id: "proj-devops-1",
        name: "preview-env-action",
        description: "Ephemeral preview deployment action with automatic PR comment cleanup.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 520,
        forks: 76,
        issues: 8,
        pullRequests: 2,
        coverImage: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "elenarod",
        action: "released v1.3.0 of",
        target: "preview-env-action",
        timestamp: "9 hours ago",
      },
    ],
  },
  {
    id: "team-12",
    name: "QA Reliability Hub",
    slug: "qa-reliability",
    description:
      "End-to-end testing engineers creating deterministic Playwright suites and visual regression kits.",
    mission:
      "Helping teams catch regressions before merge through fast, flake-free browser and API testing harnesses.",
    avatar: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1200&q=80",
    location: "Dublin, Ireland",
    website: "https://qareliability.io",
    createdAt: "December 2023",
    members: 615,
    projects: 17,
    xp: 15900,
    isMember: false,
    topics: ["Playwright", "E2E Testing", "Vitest", "Visual Diffs", "A11y"],
    teamMembers: [SHARED_MEMBERS[4], SHARED_MEMBERS[3]],
    teamProjects: [
      {
        id: "proj-qa-1",
        name: "snapshot-guard",
        description: "Deterministic viewport snapshot runner with automatic layout shift alerts.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 412,
        forks: 58,
        issues: 5,
        pullRequests: 3,
        coverImage: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "annawilliams",
        action: "updated visual baseline runner in",
        target: "snapshot-guard",
        timestamp: "1 day ago",
      },
    ],
  },
  {
    id: "team-13",
    name: "Docs & DX Guild",
    slug: "docs-dx-guild",
    description:
      "Technical writers and developer advocates crafting interactive API docs and onboarding guides.",
    mission:
      "Elevating developer experience through clear documentation architecture, runnable examples, and searchable specs.",
    avatar: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80",
    location: "Lisbon, Portugal",
    website: "https://docsdx.dev",
    createdAt: "January 2024",
    members: 530,
    projects: 14,
    xp: 10200,
    isMember: true,
    topics: ["MDX", "OpenAPI", "Developer Experience", "Search", "Guides"],
    teamMembers: [SHARED_MEMBERS[0], SHARED_MEMBERS[4]],
    teamProjects: [
      {
        id: "proj-dx-1",
        name: "openapi-playground",
        description: "Zero-config interactive REST explorer generated directly from OpenAPI 3.1 specs.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 685,
        forks: 94,
        issues: 7,
        pullRequests: 4,
        coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "sarahchen",
        action: "published MDX starter in",
        target: "openapi-playground",
        timestamp: "2 days ago",
      },
    ],
  },
  {
    id: "team-14",
    name: "Rust Tooling Lab",
    slug: "rust-tooling",
    description:
      "Emerging collective building fast CLI utilities, linters, and terminal workflows in Rust.",
    mission:
      "Exploring ergonomic Rust developer tooling for everyday software engineering tasks.",
    avatar: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=1200&q=80",
    location: "Remote",
    website: "https://rusttooling.dev",
    createdAt: "August 2024",
    members: 215,
    projects: 8,
    xp: 1850,
    isMember: false,
    topics: ["Rust", "CLI", "TUI", "Linters", "Performance"],
    teamMembers: [SHARED_MEMBERS[1], SHARED_MEMBERS[3]],
    teamProjects: [
      {
        id: "proj-rust-1",
        name: "git-pulse-cli",
        description: "Fast terminal dashboard summarizing branch health and open review queues.",
        language: "Rust",
        languageColor: "#dea584",
        stars: 240,
        forks: 29,
        issues: 4,
        pullRequests: 2,
        coverImage: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "project",
        user: "marcusj",
        action: "pushed v0.4.0 to",
        target: "git-pulse-cli",
        timestamp: "6 hours ago",
      },
    ],
  },
  {
    id: "team-15",
    name: "WebGPU Experiments",
    slug: "webgpu-experiments",
    description:
      "Creative engineers prototyping real-time shaders, physics simulations, and browser-native compute.",
    mission:
      "Documenting practical WebGPU patterns and lightweight rendering demos for the open web.",
    avatar: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80",
    location: "Amsterdam, NL",
    website: "https://webgpuexp.dev",
    createdAt: "October 2024",
    members: 148,
    projects: 5,
    xp: 950,
    isMember: false,
    topics: ["WebGPU", "WGSL", "Shaders", "Graphics", "Canvas"],
    teamMembers: [SHARED_MEMBERS[3], SHARED_MEMBERS[0]],
    teamProjects: [
      {
        id: "proj-gpu-1",
        name: "wgsl-playground",
        description: "Minimal browser scratchpad for writing and benchmarking WGSL compute shaders.",
        language: "TypeScript",
        languageColor: "#3178c6",
        stars: 165,
        forks: 18,
        issues: 3,
        pullRequests: 1,
        coverImage: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "update",
        user: "davidkim",
        action: "shared fluid shader demo in",
        target: "wgsl-playground",
        timestamp: "1 day ago",
      },
    ],
  },
  {
    id: "team-16",
    name: "Open Hardware Devs",
    slug: "open-hardware",
    description:
      "Firmware and IoT builders publishing schematics, ESP32 drivers, and edge telemetry libraries.",
    mission:
      "Lowering the barrier to reproducible hardware prototyping and open-source firmware updates.",
    avatar: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
    location: "Curitiba, Brazil",
    website: "https://openhw.dev",
    createdAt: "September 2024",
    members: 312,
    projects: 11,
    xp: 4100,
    isMember: true,
    topics: ["Embedded", "ESP32", "MQTT", "Firmware", "IoT"],
    teamMembers: [SHARED_MEMBERS[2], SHARED_MEMBERS[3]],
    teamProjects: [
      {
        id: "proj-hw-1",
        name: "edge-sensor-sdk",
        description: "Low-power MQTT telemetry SDK with OTA rollback protection for microcontrollers.",
        language: "C++",
        languageColor: "#f34b7d",
        stars: 298,
        forks: 41,
        issues: 6,
        pullRequests: 2,
        coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
      },
    ],
    activities: [
      {
        id: "1",
        type: "member",
        user: "elenarod",
        action: "joined",
        target: "Open Hardware Devs",
        timestamp: "3 days ago",
      },
    ],
  },
];

export function findTeamById(id: string | undefined): TeamDetail {
  if (!id) return TEAMS_DATA[0];
  return TEAMS_DATA.find((team) => team.id === id || team.slug === id) ?? TEAMS_DATA[0];
}
