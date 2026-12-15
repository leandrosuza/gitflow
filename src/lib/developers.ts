export interface DeveloperExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
}

export interface DeveloperProject {
  id: string;
  name: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
}

export interface DeveloperActivity {
  type: "commit" | "pr" | "star" | "fork";
  message: string;
  repo: string;
  time: string;
}

export interface DeveloperPost {
  id: string;
  projectId?: string;
  author: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  media: {
    type: "carousel";
    current: number;
    total: number;
    image: string;
  } | null;
  likes: number;
  comments: number;
  shares: number;
  impressions: string;
}

export interface ProfileData {
  id: string;
  name: string;
  username: string;
  headline: string;
  location: string;
  avatar: string;
  coverImage: string;
  bio: string;
  followers: number;
  connections: number;
  repositories: number;
  xp: number;
  openToWork: boolean;
  workMode: string;
  workLocation: string;
  isFollowing?: boolean;
  skills: string[];
  experience: DeveloperExperience[];
  projects: DeveloperProject[];
  activity: DeveloperActivity[];
  posts: DeveloperPost[];
}

export const OWN_PROFILE: ProfileData = {
  id: "me",
  name: "Alex Developer",
  username: "alexdev",
  headline: "Hey, Dev · Full-Stack Engineer building scalable systems",
  location: "San Francisco, CA",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
  coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&h=400&fit=crop",
  bio: "Full-Stack Engineer focused on scalable web architectures, TypeScript, React 19, and distributed systems. Passionate about open source, developer experience, and performance.",
  followers: 1234,
  connections: 892,
  repositories: 64,
  xp: 18420,
  openToWork: true,
  workMode: "Remote",
  workLocation: "United States",
  skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker", "GraphQL"],
  experience: [
    {
      id: "exp-1",
      company: "GitFlow Labs",
      role: "Senior Full-Stack Engineer",
      period: "2022 - Present",
      description: "Leading frontend architecture and high-availability Node.js services for developer collaboration tools.",
    },
    {
      id: "exp-2",
      company: "CloudScale Tech",
      role: "Full-Stack Developer",
      period: "2019 - 2022",
      description: "Built React dashboards, REST/GraphQL APIs, and automated CI/CD pipelines.",
    },
  ],
  projects: [
    {
      id: "1",
      name: "gitflow-ui",
      description: "Dark-first UI component library inspired by Primer with full TypeScript support.",
      stars: 1480,
      forks: 215,
      language: "TypeScript",
    },
    {
      id: "2",
      name: "edge-cache-kit",
      description: "Lightweight middleware for distributed caching and real-time invalidation in Next.js apps.",
      stars: 924,
      forks: 118,
      language: "TypeScript",
    },
    {
      id: "3",
      name: "dev-metrics-cli",
      description: "CLI tool for visualizing commit metrics, pull requests, and test coverage in the terminal.",
      stars: 612,
      forks: 74,
      language: "Go",
    },
  ],
  activity: [
    {
      type: "commit",
      message: "feat: add streaming server actions support to core",
      repo: "gitflow-ui",
      time: "2 hours ago",
    },
    {
      type: "pr",
      message: "Opened PR #128: Optimize hydration and dynamic route caching",
      repo: "edge-cache-kit",
      time: "5 hours ago",
    },
    {
      type: "star",
      message: "Starred next.js",
      repo: "vercel/next.js",
      time: "1 day ago",
    },
    {
      type: "fork",
      message: "Forked tailwindcss",
      repo: "tailwindlabs/tailwindcss",
      time: "2 days ago",
    },
  ],
  posts: [
    {
      id: "1",
      projectId: "pub-1",
      author: "Alex Developer",
      authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
      timestamp: "2h",
      content: "Just shipped a new architecture for React 19! 🚀 Focused on server actions and TypeScript. Check out the link in the comments.",
      media: {
        type: "carousel",
        current: 1,
        total: 3,
        image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=500&fit=crop",
      },
      likes: 142,
      comments: 23,
      shares: 8,
      impressions: "4.2K",
    },
    {
      id: "2",
      projectId: "pub-2",
      author: "Alex Developer",
      authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
      timestamp: "1d",
      content: "Quick tip: only use `useMemo` when the computation is truly expensive. Premature optimization is the root of all evil! 💡",
      media: null,
      likes: 89,
      comments: 12,
      shares: 3,
      impressions: "1.8K",
    },
  ],
};

interface DeveloperSeed {
  id: string;
  name: string;
  username: string;
  avatar: string;
  coverImage: string;
  headline: string;
  bio: string;
  location: string;
  followers: number;
  following: number;
  repositories: number;
  skills: string[];
  xp: number;
  isFollowing: boolean;
  company: string;
  role: string;
  featuredProject: {
    name: string;
    description: string;
    language: string;
    stars: number;
    forks: number;
  };
}

const DEVELOPER_SEEDS: DeveloperSeed[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&h=400&fit=crop",
    headline: "Senior Frontend Engineer · React, TypeScript & Design Systems",
    bio: "Full-stack developer passionate about React, TypeScript, and building scalable applications. Open source contributor and design system maintainer.",
    location: "San Francisco, CA",
    followers: 1240,
    following: 345,
    repositories: 89,
    skills: ["TypeScript", "React", "Node.js", "Next.js", "Tailwind CSS", "GraphQL"],
    xp: 8750,
    isFollowing: false,
    company: "Meta",
    role: "Senior Frontend Engineer",
    featuredProject: {
      name: "design-system",
      description: "Comprehensive UI component library built with React, TypeScript, and accessible primitives.",
      language: "TypeScript",
      stars: 2341,
      forks: 412,
    },
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1920&h=400&fit=crop",
    headline: "Tech Lead @ Stripe · Distributed Systems & Microservices",
    bio: "Backend engineer specializing in distributed systems and microservices architecture. Python, Go, and Rust enthusiast.",
    location: "New York, NY",
    followers: 892,
    following: 234,
    repositories: 156,
    skills: ["Python", "Go", "Rust", "Kafka", "PostgreSQL", "gRPC"],
    xp: 12300,
    isFollowing: true,
    company: "Stripe",
    role: "Staff Backend Engineer",
    featuredProject: {
      name: "event-mesh-go",
      description: "High-throughput event router and idempotent ledger pipeline written in Go.",
      language: "Go",
      stars: 1640,
      forks: 198,
    },
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&h=400&fit=crop",
    headline: "DevOps Engineer at AWS · Kubernetes & Cloud Infrastructure",
    bio: "DevOps engineer with expertise in Kubernetes, CI/CD pipelines, and cloud infrastructure. Automating everything.",
    location: "Austin, TX",
    followers: 2341,
    following: 567,
    repositories: 72,
    skills: ["Go", "Docker", "Kubernetes", "Terraform", "AWS", "GitHub Actions"],
    xp: 18200,
    isFollowing: false,
    company: "AWS",
    role: "Senior DevOps Engineer",
    featuredProject: {
      name: "k8s-zero-downtime",
      description: "Progressive canary deployment toolkit and automated readiness checks for Kubernetes.",
      language: "Go",
      stars: 1920,
      forks: 284,
    },
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&h=400&fit=crop",
    headline: "Mobile Engineer · Swift, Kotlin & Cross-Platform Apps",
    bio: "Mobile developer focused on iOS and Android applications. Flutter and React Native expert crafting 60fps mobile experiences.",
    location: "Seattle, WA",
    followers: 1567,
    following: 423,
    repositories: 45,
    skills: ["Swift", "Kotlin", "Flutter", "React Native", "TypeScript"],
    xp: 3200,
    isFollowing: false,
    company: "MobileFlow",
    role: "Mobile Architect",
    featuredProject: {
      name: "motion-kit-mobile",
      description: "Fluid gesture and spring animation primitives for React Native and Flutter.",
      language: "Kotlin",
      stars: 745,
      forks: 92,
    },
  },
  {
    id: "5",
    name: "Anna Williams",
    username: "annawilliams",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=1920&h=400&fit=crop",
    headline: "Frontend & UI/UX Engineer · Accessible Web Experiences",
    bio: "Frontend developer with a passion for UI/UX design. Creating beautiful and accessible web experiences.",
    location: "Portland, OR",
    followers: 982,
    following: 312,
    repositories: 98,
    skills: ["JavaScript", "CSS", "Figma", "React", "Accessibility"],
    xp: 5600,
    isFollowing: true,
    company: "PixelCraft Studio",
    role: "Lead UI Engineer",
    featuredProject: {
      name: "a11y-primitives",
      description: "Zero-dependency accessible dialog, combobox, and keyboard navigation utilities.",
      language: "TypeScript",
      stars: 1120,
      forks: 143,
    },
  },
  {
    id: "6",
    name: "James Wilson",
    username: "jameswilson",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&h=400&fit=crop",
    headline: "Machine Learning Engineer · Deep Learning, NLP & Vision",
    bio: "Machine learning engineer working on AI/ML projects. Deep learning, NLP, and computer vision specialist.",
    location: "Boston, MA",
    followers: 3456,
    following: 678,
    repositories: 67,
    skills: ["Python", "TensorFlow", "PyTorch", "CUDA", "MLOps"],
    xp: 24500,
    isFollowing: false,
    company: "DeepMind Labs",
    role: "Staff ML Engineer",
    featuredProject: {
      name: "ai-toolkit",
      description: "Composable utilities for embeddings, evaluation pipelines, and structured inference logging.",
      language: "Python",
      stars: 2890,
      forks: 410,
    },
  },
  {
    id: "7",
    name: "Maria Garcia",
    username: "mariagarcia",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&h=400&fit=crop",
    headline: "Security Researcher · Application & Cloud Hardening",
    bio: "Security researcher and penetration tester. Helping companies secure their applications and infrastructure.",
    location: "Denver, CO",
    followers: 756,
    following: 189,
    repositories: 34,
    skills: ["Python", "C++", "Bash", "Security Auditing", "AppSec"],
    xp: 850,
    isFollowing: false,
    company: "ShieldSec",
    role: "Security Engineer",
    featuredProject: {
      name: "jwt-audit-cli",
      description: "Automated token configuration and CORS security scanner for web APIs.",
      language: "Python",
      stars: 540,
      forks: 67,
    },
  },
  {
    id: "8",
    name: "Alex Thompson",
    username: "alexthompson",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1920&h=400&fit=crop",
    headline: "Full-Stack Developer · E-Commerce & Payment Systems",
    bio: "Full-stack developer with a focus on e-commerce and payment systems. Building fast checkout and billing infrastructure.",
    location: "Chicago, IL",
    followers: 1890,
    following: 456,
    repositories: 112,
    skills: ["PHP", "JavaScript", "SQL", "TypeScript", "Stripe API"],
    xp: 6800,
    isFollowing: false,
    company: "CartEngine",
    role: "Senior Full-Stack Engineer",
    featuredProject: {
      name: "checkout-ledger",
      description: "Idempotent order reconciliation and multi-currency ledger utilities.",
      language: "TypeScript",
      stars: 980,
      forks: 132,
    },
  },
  {
    id: "9",
    name: "Sophie Martin",
    username: "sophiemartin",
    avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1920&h=400&fit=crop",
    headline: "Data Scientist · Predictive Analytics & Data Pipelines",
    bio: "Data scientist and analyst. Turning raw telemetry into actionable insights and building reliable predictive models.",
    location: "Miami, FL",
    followers: 2134,
    following: 534,
    repositories: 56,
    skills: ["Python", "R", "SQL", "dbt", "Pandas"],
    xp: 9100,
    isFollowing: true,
    company: "MetricPulse",
    role: "Lead Data Scientist",
    featuredProject: {
      name: "forecast-bench",
      description: "Benchmarking harness for time-series forecasting models with reproducible notebooks.",
      language: "Python",
      stars: 1310,
      forks: 175,
    },
  },
  {
    id: "10",
    name: "Chris Lee",
    username: "chrislee",
    avatar: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920&h=400&fit=crop",
    headline: "Game Developer & Graphics Programmer · C++ & Shaders",
    bio: "Game developer and graphics programmer. Creating immersive real-time rendering experiences with Unity and Unreal.",
    location: "Los Angeles, CA",
    followers: 4567,
    following: 789,
    repositories: 78,
    skills: ["C#", "C++", "Unity", "Unreal Engine", "GLSL"],
    xp: 31200,
    isFollowing: false,
    company: "Vertex Interactive",
    role: "Principal Graphics Engineer",
    featuredProject: {
      name: "pbr-shader-lab",
      description: "Physically based rendering shaders and procedural lighting playground.",
      language: "C++",
      stars: 3420,
      forks: 512,
    },
  },
  {
    id: "11",
    name: "Rachel Green",
    username: "rachelgreen",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=1920&h=400&fit=crop",
    headline: "Developer Advocate & Technical Writer · Docs & DX",
    bio: "Technical writer and developer advocate. Making complex technical concepts accessible to everyone.",
    location: "Philadelphia, PA",
    followers: 1234,
    following: 345,
    repositories: 23,
    skills: ["Markdown", "TypeScript", "Python", "MDX", "OpenAPI"],
    xp: 2100,
    isFollowing: false,
    company: "DevDocs Co",
    role: "Senior Developer Advocate",
    featuredProject: {
      name: "docs-starter-mdx",
      description: "Clean documentation portal template with live API playgrounds and search.",
      language: "TypeScript",
      stars: 865,
      forks: 129,
    },
  },
  {
    id: "12",
    name: "Tom Anderson",
    username: "tomanderson",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1920&h=400&fit=crop",
    headline: "Protocol & Smart Contract Engineer · Rust & Solidity",
    bio: "Protocol developer and smart contract engineer building audited, gas-efficient decentralized applications.",
    location: "Phoenix, AZ",
    followers: 890,
    following: 234,
    repositories: 45,
    skills: ["Solidity", "Rust", "JavaScript", "Foundry", "Zero-Knowledge"],
    xp: 4100,
    isFollowing: false,
    company: "ChainCore",
    role: "Smart Contract Engineer",
    featuredProject: {
      name: "zk-verifier-rs",
      description: "Lightweight Rust crate for verifying zero-knowledge proofs in browser and edge runtimes.",
      language: "Rust",
      stars: 710,
      forks: 88,
    },
  },
];

export const DEVELOPER_PROFILES: ProfileData[] = DEVELOPER_SEEDS.map((dev) => ({
  id: dev.id,
  name: dev.name,
  username: dev.username,
  headline: dev.headline,
  location: dev.location,
  avatar: dev.avatar,
  coverImage: dev.coverImage,
  bio: dev.bio,
  followers: dev.followers,
  connections: dev.following,
  repositories: dev.repositories,
  xp: dev.xp,
  openToWork: false,
  workMode: "Hybrid",
  workLocation: dev.location,
  isFollowing: dev.isFollowing,
  skills: dev.skills,
  experience: [
    {
      id: `${dev.id}-exp-1`,
      company: dev.company,
      role: dev.role,
      period: "2022 - Present",
      description: `Leading engineering initiatives and core architecture for ${dev.skills.slice(0, 3).join(", ")} platforms.`,
    },
    {
      id: `${dev.id}-exp-2`,
      company: "Open Source Collective",
      role: "Core Contributor",
      period: "2019 - 2022",
      description: `Maintained community tooling and libraries in ${dev.skills[0]} with focus on developer experience.`,
    },
  ],
  projects: [
    {
      id: dev.id,
      name: dev.featuredProject.name,
      description: dev.featuredProject.description,
      stars: dev.featuredProject.stars,
      forks: dev.featuredProject.forks,
      language: dev.featuredProject.language,
    },
    {
      id: "1",
      name: `${dev.username}-starter`,
      description: `Production template using ${dev.skills.slice(0, 2).join(" & ")} with strict typing and CI checks.`,
      stars: Math.max(120, Math.round(dev.featuredProject.stars / 3)),
      forks: Math.max(18, Math.round(dev.featuredProject.forks / 3)),
      language: dev.featuredProject.language,
    },
  ],
  activity: [
    {
      type: "commit",
      message: `feat: improve performance and test coverage in ${dev.featuredProject.name}`,
      repo: dev.featuredProject.name,
      time: "1 hour ago",
    },
    {
      type: "pr",
      message: "Opened PR #42: Refactor core module and update documentation",
      repo: dev.featuredProject.name,
      time: "4 hours ago",
    },
    {
      type: "star",
      message: "Starred react-architecture",
      repo: "dev/react-architecture",
      time: "1 day ago",
    },
    {
      type: "fork",
      message: "Forked design-system",
      repo: "dev/design-system",
      time: "2 days ago",
    },
  ],
  posts: [
    {
      id: `${dev.id}-p1`,
      projectId: dev.id,
      author: dev.name,
      authorAvatar: dev.avatar,
      timestamp: "3h",
      content: `Just published new improvements to ${dev.featuredProject.name} using ${dev.skills.slice(0, 2).join(" and ")}. Feedback and PRs are always welcome!`,
      media: {
        type: "carousel",
        current: 1,
        total: 2,
        image: dev.coverImage,
      },
      likes: Math.round(dev.followers / 12),
      comments: Math.max(4, Math.round(dev.repositories / 6)),
      shares: Math.max(2, Math.round(dev.repositories / 15)),
      impressions: "2.4K",
    },
    {
      id: `${dev.id}-p2`,
      projectId: dev.id,
      author: dev.name,
      authorAvatar: dev.avatar,
      timestamp: "2d",
      content: `${dev.bio}`,
      media: null,
      likes: Math.round(dev.followers / 18),
      comments: Math.max(3, Math.round(dev.repositories / 9)),
      shares: 4,
      impressions: "1.1K",
    },
  ],
}));

export function findDeveloperProfile(identifier: string | null): ProfileData | null {
  if (!identifier) return null;
  const normalized = identifier.trim().toLowerCase();
  return (
    DEVELOPER_PROFILES.find(
      (dev) => dev.id.toLowerCase() === normalized || dev.username.toLowerCase() === normalized
    ) ?? null
  );
}
