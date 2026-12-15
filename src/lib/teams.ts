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
  isMember: boolean;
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
    isMember: true,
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
];

export function findTeamById(id: string | undefined): TeamDetail {
  if (!id) return TEAMS_DATA[0];
  return TEAMS_DATA.find((team) => team.id === id || team.slug === id) ?? TEAMS_DATA[0];
}
