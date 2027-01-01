import type { MarketplaceCategory } from "@/lib/marketplace";
import { INITIAL_PUBLISHED } from "@/lib/projects";
import feedReactImg from "@/assets/images/feed_react_architecture_1798771788698.jpg";
import feedDistributedImg from "@/assets/images/feed_distributed_systems_1798771788539.jpg";
import feedTeamImg from "@/assets/images/feed_team_collaboration_1798771789390.jpg";
import feedDesignTokensImg from "@/assets/images/feed_design_tokens_1798771789847.jpg";
import edgeProfilerImg from "@/assets/images/discovery_edge_profiler_1797319206254.jpg";
import wasmPlaygroundImg from "@/assets/images/discovery_wasm_playground_1797319206736.jpg";
import kubernetesDeployImg from "@/assets/images/short_kubernetes_deploy_1797319205472.jpg";
import rustCliImg from "@/assets/images/short_rust_cli_speed_1797319205826.jpg";

export type PostCategory = "update" | "project" | "engineering" | "hiring";
export type ReactionType = "like" | "celebrate" | "insightful";

export interface FeedComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  timestamp: string;
  content: string;
  likes: number;
}

export type PostAttachment =
  | {
      kind: "image";
      image: string;
      caption?: string;
      href?: string;
      badgeLabel?: string;
    }
  | {
      kind: "project";
      projectId: string;
      name: string;
      owner: string;
      description: string;
      language: string;
      stars: number;
      forks: number;
      image?: string;
    }
  | {
      kind: "code";
      filename: string;
      language: string;
      code: string;
    }
  | {
      kind: "poll";
      question: string;
      closesIn: string;
      options: { id: string; label: string; votes: number }[];
    }
  | {
      kind: "job";
      jobId: string;
      title: string;
      company: string;
      location: string;
      workType: string;
      employmentType: string;
      salaryRange: string;
      tags: string[];
    }
  | {
      kind: "marketplace";
      listingId: string;
      category: MarketplaceCategory;
      title: string;
      highlight: string;
      price: number;
      billingUnit: string;
      rating: number;
      image?: string;
    };

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorHeadline: string;
  authorAvatar?: string;
  degree: "You" | "1st" | "2nd" | "3rd";
  timestamp: string;
  minutesAgo: number;
  category: PostCategory;
  contextNote?: string;
  content: string;
  topics: string[];
  attachment?: PostAttachment;
  reactions: Record<ReactionType, number>;
  reposts: number;
  comments: FeedComment[];
}

export interface TrendingNewsItem {
  id: string;
  title: string;
  topic: string;
  timeAgo: string;
  readers: string;
}

export const POST_CATEGORY_FILTERS = [
  { value: "all", label: "All" },
  { value: "following", label: "Following" },
  { value: "project", label: "Projects" },
  { value: "engineering", label: "Engineering" },
  { value: "hiring", label: "Hiring" },
  { value: "saved", label: "Saved" },
] as const;

export type FeedFilterValue = (typeof POST_CATEGORY_FILTERS)[number]["value"];
export type FeedSortValue = "top" | "recent";

export const LINKABLE_PROJECTS = INITIAL_PUBLISHED.map((project) => ({
  id: project.id,
  name: project.name,
  owner: project.owner,
  description: project.description,
  language: project.language,
  stars: project.stars,
  forks: project.forks,
}));

export const TRENDING_NEWS: TrendingNewsItem[] = [
  {
    id: "news-1",
    title: "React 19 Server Actions reshape full-stack monorepos",
    topic: "React19",
    timeAgo: "2h ago",
    readers: "14,820 readers",
  },
  {
    id: "news-2",
    title: "Zero-downtime Kubernetes canary patterns gain traction",
    topic: "Kubernetes",
    timeAgo: "4h ago",
    readers: "9,340 readers",
  },
  {
    id: "news-3",
    title: "TypeScript 5.8 benchmarks cut monorepo CI times by 34%",
    topic: "TypeScript",
    timeAgo: "6h ago",
    readers: "18,210 readers",
  },
  {
    id: "news-4",
    title: "Teams standardize on idempotent Go event pipelines",
    topic: "DistributedSystems",
    timeAgo: "9h ago",
    readers: "7,650 readers",
  },
  {
    id: "news-5",
    title: "Rust CLIs replace legacy Node build scripts in enterprise",
    topic: "Rust",
    timeAgo: "1d ago",
    readers: "11,490 readers",
  },
];

export const INITIAL_FEED_POSTS: FeedPost[] = [
  {
    id: "post-1",
    authorId: "1",
    authorName: "Sarah Chen",
    authorUsername: "sarahchen",
    authorHeadline: "Senior Frontend Engineer at Meta · Design Systems & React",
    degree: "2nd",
    timestamp: "2h",
    minutesAgo: 120,
    category: "project",
    contextNote: "Featured release in React19",
    content:
      "After six months of refactoring our internal dashboard templates, we just open-sourced v2.4 of react-architecture.\n\nThe biggest win wasn't just bundle size—it was eliminating waterfall fetches between nested layouts and standardizing typed server action boundaries across 14 squads. Hydration time on our heaviest workspace routes dropped from 640ms to 190ms.\n\nWould love feedback from anyone migrating large React 18 codebases right now.",
    topics: ["React19", "TypeScript", "Architecture"],
    attachment: {
      kind: "project",
      projectId: "pub-1",
      name: "react-architecture",
      owner: "dev",
      description:
        "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens.",
      language: "TypeScript",
      stars: 1240,
      forks: 234,
      image: feedReactImg.src,
    },
    reactions: { like: 184, celebrate: 62, insightful: 48 },
    reposts: 37,
    comments: [
      {
        id: "c-101",
        authorId: "5",
        authorName: "Anna Williams",
        authorRole: "Lead UI Engineer at PixelCraft",
        timestamp: "1h",
        content:
          "The layout Suspense boundaries in this repo saved us two sprints of trial-and-error. Cleanest boundary split I have seen.",
        likes: 19,
      },
      {
        id: "c-102",
        authorId: "2",
        authorName: "Marcus Johnson",
        authorRole: "Staff Backend Engineer at Stripe",
        timestamp: "42m",
        content:
          "Pairing typed server actions with explicit error unions makes frontend-backend contract reviews so much calmer.",
        likes: 11,
      },
    ],
  },
  {
    id: "post-2",
    authorId: "2",
    authorName: "Marcus Johnson",
    authorUsername: "marcusj",
    authorHeadline: "Staff Backend Engineer at Stripe · Distributed Systems & Go",
    degree: "1st",
    timestamp: "3h",
    minutesAgo: 180,
    category: "engineering",
    contextNote: "Trending in DistributedSystems",
    content:
      "A pattern that prevented two separate retry storms for us this quarter: always combine exponential backoff with full jitter AND an explicit idempotency key derived from the domain event ID, never the HTTP attempt.\n\nHere is the exact Go middleware wrapper we use before dispatching downstream ledger mutations:",
    topics: ["Go", "DistributedSystems", "Reliability"],
    attachment: {
      kind: "code",
      filename: "pkg/retry/idempotent_dispatch.go",
      language: "Go",
      code: `func DispatchWithBackoff(ctx context.Context, key string, fn func() error) error {
  base := 40 * time.Millisecond
  for attempt := 0; attempt < 4; attempt++ {
    if err := fn(); err == nil || errors.Is(err, ErrNonRetryable) {
      return err
    }
    jitter := time.Duration(rand.Int63n(int64(base << attempt)))
    select {
    case <-time.After(jitter):
    case <-ctx.Done():
      return ctx.Err()
    }
  }
  return fmt.Errorf("idempotency key %s exhausted retries", key)
}`,
    },
    reactions: { like: 215, celebrate: 24, insightful: 139 },
    reposts: 64,
    comments: [
      {
        id: "c-201",
        authorId: "3",
        authorName: "Elena Rodriguez",
        authorRole: "Senior DevOps Engineer at AWS",
        timestamp: "2h",
        content:
          "Full jitter + context cancellation check is essential. Too many retry loops keep hammering pods even after the gateway already timed out.",
        likes: 28,
      },
    ],
  },
  {
    id: "post-3",
    authorId: "3",
    authorName: "Elena Rodriguez",
    authorUsername: "elenarod",
    authorHeadline: "Senior DevOps Engineer at AWS · Kubernetes & Cloud Infrastructure",
    degree: "2nd",
    timestamp: "5h",
    minutesAgo: 300,
    category: "engineering",
    content:
      "Curious how engineering teams here handle production Kubernetes rollouts for stateful or high-throughput APIs.\n\nWe just migrated 18 services from standard rolling updates to automated metric-gated canaries and cut rollback MTTR under 90 seconds. Which strategy is your primary default right now?",
    topics: ["Kubernetes", "DevOps", "CloudNative"],
    attachment: {
      kind: "poll",
      question: "What is your team's primary production deployment strategy in 2026?",
      closesIn: "4 days left",
      options: [
        { id: "opt-1", label: "Rolling updates with strict readiness probes", votes: 148 },
        { id: "opt-2", label: "Automated canary rollouts (Argo / Flagger)", votes: 214 },
        { id: "opt-3", label: "Blue-green deployments at load balancer", votes: 96 },
        { id: "opt-4", label: "Feature-flagged dark launches", votes: 112 },
      ],
    },
    reactions: { like: 129, celebrate: 18, insightful: 74 },
    reposts: 29,
    comments: [
      {
        id: "c-301",
        authorId: "6",
        authorName: "James Wilson",
        authorRole: "Staff ML Engineer at DeepMind Labs",
        timestamp: "3h",
        content:
          "Canary + shadow traffic for inference services has saved us from subtle latency regressions multiple times.",
        likes: 15,
      },
    ],
  },
  {
    id: "post-4",
    authorId: "5",
    authorName: "Anna Williams",
    authorUsername: "annawilliams",
    authorHeadline: "Lead UI Engineer at PixelCraft Studio · Accessible Systems",
    degree: "1st",
    timestamp: "6h",
    minutesAgo: 360,
    category: "update",
    contextNote: "Sarah Chen reacted to this",
    content:
      "Design reviews used to take three days of back-and-forth screenshots between engineering and design. Once we mapped every spacing step, border hairline, and semantic color variable to a single shared token table, PR reviews shifted from pixel-pushing to interaction quality.\n\nHere is a snapshot from this afternoon's token audit workshop with our frontend platform team.",
    topics: ["DesignSystems", "Accessibility", "CSS"],
    attachment: {
      kind: "image",
      image: feedDesignTokensImg.src,
      caption: "GitFlow UI Token Audit · Primer-inspired dark slate and cobalt hierarchy",
      href: "/projects/pub-3",
      badgeLabel: "Explore design-system",
    },
    reactions: { like: 263, celebrate: 81, insightful: 59 },
    reposts: 42,
    comments: [
      {
        id: "c-401",
        authorId: "1",
        authorName: "Sarah Chen",
        authorRole: "Senior Frontend Engineer at Meta",
        timestamp: "4h",
        content:
          "Zero-runtime CSS variables + strict tabular numerals made our analytics tables feel twice as calm overnight.",
        likes: 22,
      },
    ],
  },
  {
    id: "post-5",
    authorId: "1",
    authorName: "Sarah Chen",
    authorUsername: "sarahchen",
    authorHeadline: "Senior Frontend Engineer at Meta · Design Systems & React",
    degree: "2nd",
    timestamp: "8h",
    minutesAgo: 480,
    category: "hiring",
    contextNote: "Hiring in your network",
    content:
      "PixelForge is hiring a Senior Frontend Engineer to co-own their React 19 collaborative canvas and design token engine.\n\nFully remote team across the Americas, strong async engineering culture, and deep focus on 60fps UI performance. Happy to refer engineers who care deeply about accessibility and clean state architecture.",
    topics: ["Hiring", "React19", "RemoteWork"],
    attachment: {
      kind: "job",
      jobId: "job-1",
      title: "Senior Frontend Engineer",
      company: "PixelForge",
      location: "São Paulo, BR",
      workType: "Remote",
      employmentType: "Full-time",
      salaryRange: "R$ 14k – R$ 20k / mês",
      tags: ["React", "Next.js", "TypeScript", "Tailwind"],
    },
    reactions: { like: 94, celebrate: 31, insightful: 12 },
    reposts: 48,
    comments: [
      {
        id: "c-501",
        authorId: "4",
        authorName: "David Kim",
        authorRole: "Mobile Architect at MobileFlow",
        timestamp: "6h",
        content:
          "Shared this with two senior engineers on my former UI infra team—amazing product direction at PixelForge.",
        likes: 9,
      },
    ],
  },
  {
    id: "post-6",
    authorId: "2",
    authorName: "Marcus Johnson",
    authorUsername: "marcusj",
    authorHeadline: "Staff Backend Engineer at Stripe · Distributed Systems & Go",
    degree: "1st",
    timestamp: "11h",
    minutesAgo: 660,
    category: "project",
    content:
      "I compiled all of our production Go patterns—consensus, backpressure queues, gRPC circuit breaking, and Prometheus load testing—into a complete hands-on systems course & starter repository on the GitFlow Marketplace.\n\nIncludes 32 structured video modules plus the full benchmark harness we use to stress-test 50k RPS clusters.",
    topics: ["Go", "DistributedSystems", "Marketplace"],
    attachment: {
      kind: "marketplace",
      listingId: "mkt-1",
      category: "course",
      title: "Distributed Systems & High-Throughput Go in Production",
      highlight: "32 modules · 14h video",
      price: 89,
      billingUnit: "one-time",
      rating: 4.9,
      image: feedDistributedImg.src,
    },
    reactions: { like: 176, celebrate: 95, insightful: 44 },
    reposts: 33,
    comments: [
      {
        id: "c-601",
        authorId: "9",
        authorName: "Sophie Martin",
        authorRole: "Lead Data Scientist at MetricPulse",
        timestamp: "9h",
        content:
          "Module 4 on Raft leader election and bounded worker pools alone is worth bookmarking.",
        likes: 14,
      },
    ],
  },
  {
    id: "post-7",
    authorId: "9",
    authorName: "Sophie Martin",
    authorUsername: "sophiemartin",
    authorHeadline: "Lead Data Scientist at MetricPulse · Telemetry & Forecasting",
    degree: "1st",
    timestamp: "1d",
    minutesAgo: 1440,
    category: "update",
    content:
      "Architecture pairing beats solo debugging every single time.\n\nSpent 90 minutes walking through edge p95 flamegraphs and cold-start traces with our infra squad today. We identified one redundant TLS handshake per worker hop that cut regional tail latency by 28%.",
    topics: ["Performance", "Edge", "Teamwork"],
    attachment: {
      kind: "image",
      image: feedTeamImg.src,
      caption: "Weekly architecture review session · Edge latency & flamegraph triage",
      href: "/organizations/team-1",
      badgeLabel: "View organization",
    },
    reactions: { like: 312, celebrate: 47, insightful: 88 },
    reposts: 25,
    comments: [],
  },
  {
    id: "post-8",
    authorId: "10",
    authorName: "Chris Lee",
    authorUsername: "chrislee",
    authorHeadline: "Principal Graphics Engineer at Vertex · C++, Rust & Wasm",
    degree: "3rd",
    timestamp: "1d",
    minutesAgo: 1620,
    category: "engineering",
    content:
      "Replaced a 4.2-second legacy Node asset pre-processor with a single static Rust CLI compiled via Cargo + Tokio. Cold execution now finishes in 118ms with deterministic JSON logs for CI.\n\nIf your team has slow build glue scripts, rewriting the hottest 300 lines in Rust or Go pays dividends every single commit.",
    topics: ["Rust", "Performance", "CLI"],
    attachment: {
      kind: "image",
      image: rustCliImg.src,
      caption: "60s engineering highlight · Fast Rust CLIs with Clap & Tokio",
      href: "/projects",
      badgeLabel: "Browse CLI repositories",
    },
    reactions: { like: 245, celebrate: 39, insightful: 103 },
    reposts: 51,
    comments: [
      {
        id: "c-801",
        authorId: "12",
        authorName: "Tom Anderson",
        authorRole: "Protocol Engineer at ChainCore",
        timestamp: "18h",
        content:
          "Rayon + Tokio for parallel file hashing gave us a 14x speedup on monorepo release verification.",
        likes: 17,
      },
    ],
  },
  {
    id: "post-9",
    authorId: "3",
    authorName: "Elena Rodriguez",
    authorUsername: "elenarod",
    authorHeadline: "Senior DevOps Engineer at AWS · Kubernetes & Cloud Infrastructure",
    degree: "2nd",
    timestamp: "2d",
    minutesAgo: 2880,
    category: "project",
    content:
      "Open-sourced our edge profiler & WebAssembly sandbox notes after testing portable telemetry probes across 12 regions. Zero external collectors required during local benchmarks.",
    topics: ["Kubernetes", "Edge", "WebAssembly"],
    attachment: {
      kind: "image",
      image: edgeProfilerImg.src,
      caption: "Edge Latency Profiler · Regional TLS & p95 trace inspection",
      href: "/projects/pub-4",
      badgeLabel: "Inspect repository",
    },
    reactions: { like: 158, celebrate: 28, insightful: 67 },
    reposts: 19,
    comments: [],
  },
  {
    id: "post-10",
    authorId: "6",
    authorName: "James Wilson",
    authorUsername: "jameswilson",
    authorHeadline: "Staff ML Engineer at DeepMind Labs · Evaluation & Inference",
    degree: "2nd",
    timestamp: "2d",
    minutesAgo: 3100,
    category: "project",
    content:
      "Shipping our modular evaluation & WebAssembly runtime playground together with ai-toolkit. Deterministic replay of prompt & embedding regressions right inside your PR check suite.",
    topics: ["AI", "WebAssembly", "TypeScript"],
    attachment: {
      kind: "image",
      image: wasmPlaygroundImg.src,
      caption: "Portable Wasm inference & evaluation sandbox",
      href: "/projects/pub-2",
      badgeLabel: "Open ai-toolkit",
    },
    reactions: { like: 198, celebrate: 54, insightful: 91 },
    reposts: 31,
    comments: [],
  },
  {
    id: "post-11",
    authorId: "11",
    authorName: "Rachel Green",
    authorUsername: "rachelgreen",
    authorHeadline: "Senior Developer Advocate · Technical Writing & DX",
    degree: "3rd",
    timestamp: "3d",
    minutesAgo: 4320,
    category: "hiring",
    content:
      "DataGrid is expanding their distributed systems platform team (Remote across the Americas). Great opportunity if you enjoy high-throughput Go, gRPC, and real-time analytics pipelines.",
    topics: ["Hiring", "Go", "DistributedSystems"],
    attachment: {
      kind: "job",
      jobId: "job-2",
      title: "Backend Engineer — Distributed Systems",
      company: "DataGrid",
      location: "Remote (Americas)",
      workType: "Remote",
      employmentType: "Full-time",
      salaryRange: "US$ 8k – US$ 12k / month",
      tags: ["Go", "Kubernetes", "PostgreSQL", "gRPC"],
    },
    reactions: { like: 84, celebrate: 19, insightful: 16 },
    reposts: 27,
    comments: [],
  },
  {
    id: "post-12",
    authorId: "3",
    authorName: "Elena Rodriguez",
    authorUsername: "elenarod",
    authorHeadline: "Senior DevOps Engineer at AWS · Kubernetes & Cloud Infrastructure",
    degree: "2nd",
    timestamp: "4d",
    minutesAgo: 5760,
    category: "engineering",
    content:
      "Quick checklist before every production cluster upgrade: verify PodDisruptionBudgets, pin admission webhook timeouts under 3 seconds, and test rollback scripts on staging with real synthetic load.",
    topics: ["Kubernetes", "DevOps"],
    attachment: {
      kind: "image",
      image: kubernetesDeployImg.src,
      caption: "Zero-downtime Kubernetes rollouts checklist",
      href: "/marketplace/mkt-3",
      badgeLabel: "View Kubernetes audit service",
    },
    reactions: { like: 221, celebrate: 33, insightful: 118 },
    reposts: 45,
    comments: [],
  },
];
