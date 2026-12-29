import { TEAMS_DATA } from "@/lib/teams";
import shortKubernetesImg from "@/assets/images/short_kubernetes_deploy_1797319205472.jpg";
import shortRustImg from "@/assets/images/short_rust_cli_speed_1797319205826.jpg";
import discoveryEdgeImg from "@/assets/images/discovery_edge_profiler_1797319206254.jpg";
import discoveryWasmImg from "@/assets/images/discovery_wasm_playground_1797319206736.jpg";

export const RECENT_PROJECTS = [
  {
    id: "pub-1",
    title: "react-architecture",
    description: "Modern React application architecture with best practices",
    language: "TypeScript",
    stars: 1240,
    forks: 234,
    issues: 18,
    pullRequests: 7,
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=640&h=360&fit=crop",
  },
  {
    id: "pub-2",
    title: "ai-toolkit",
    description: "Collection of AI/ML utilities and helpers",
    language: "Python",
    stars: 892,
    forks: 156,
    issues: 9,
    pullRequests: 4,
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&h=360&fit=crop",
  },
  {
    id: "pub-3",
    title: "design-system",
    description: "Comprehensive UI component library",
    language: "CSS",
    stars: 2341,
    forks: 412,
    issues: 32,
    pullRequests: 11,
  },
  {
    id: "pub-4",
    title: "microservices-patterns",
    description: "Microservices architecture patterns and examples",
    language: "Go",
    stars: 1567,
    forks: 289,
    issues: 24,
    pullRequests: 9,
  },
  {
    id: "pub-5",
    title: "web-security-guide",
    description: "Essential web security practices and tools",
    language: "JavaScript",
    stars: 982,
    forks: 145,
    issues: 12,
    pullRequests: 5,
  },
  {
    id: "pub-6",
    title: "cloud-native-apps",
    description: "Building cloud-native applications with Kubernetes",
    language: "TypeScript",
    stars: 756,
    forks: 98,
    issues: 6,
    pullRequests: 2,
  },
  {
    id: "pub-7",
    title: "rust-cli-starter",
    description: "Fast cross-platform CLI starter kit with Clap and Tokio",
    language: "Rust",
    stars: 1410,
    forks: 173,
    issues: 14,
    pullRequests: 6,
  },
  {
    id: "pub-8",
    title: "graphql-federation",
    description: "Scalable federated GraphQL gateway and subgraph templates",
    language: "TypeScript",
    stars: 1125,
    forks: 204,
    issues: 19,
    pullRequests: 8,
  },
];

export const SHORTS_ITEMS = [
  {
    title: "Building scalable APIs in 60s",
    author: "@devflow",
    duration: "1:00",
    views: "12K",
    thumbnail:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=700&fit=crop",
  },
  {
    title: "Git workflows explained",
    author: "@gitmaster",
    duration: "0:45",
    views: "8.5K",
    thumbnail:
      "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400&h=700&fit=crop",
  },
  {
    title: "VS Code tips you need",
    author: "@codedaily",
    duration: "0:58",
    views: "15K",
    thumbnail:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=700&fit=crop",
  },
  {
    title: "Docker for beginners",
    author: "@containerking",
    duration: "1:15",
    views: "22K",
    thumbnail:
      "https://images.unsplash.com/photo-1605745341112-85968b19335b?w=400&h=700&fit=crop",
  },
  {
    title: "React hooks mastery",
    author: "@reactninja",
    duration: "0:52",
    views: "18K",
    thumbnail:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=700&fit=crop",
  },
  {
    title: "TypeScript tips",
    author: "@typedev",
    duration: "1:10",
    views: "9.2K",
    thumbnail:
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=700&fit=crop",
  },
  {
    title: "Zero-downtime Kubernetes rollouts",
    author: "@kubeflow",
    duration: "0:55",
    views: "14K",
    thumbnail: shortKubernetesImg.src,
  },
  {
    title: "Fast Rust CLIs in 60 seconds",
    author: "@rustcraft",
    duration: "1:04",
    views: "19K",
    thumbnail: shortRustImg.src,
  },
];

export const TOP_RATED_ITEMS = [
  {
    title: "Awesome DevTools",
    description: "Curated list of developer tools and resources",
    category: "Resources",
    rating: 5,
    reviews: 342,
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop",
  },
  {
    title: "Clean Code Patterns",
    description: "Collection of clean code design patterns",
    category: "Patterns",
    rating: 4,
    reviews: 189,
  },
  {
    title: "Performance Guide",
    description: "Web performance optimization techniques",
    category: "Performance",
    rating: 5,
    reviews: 267,
  },
  {
    title: "Testing Best Practices",
    description: "Comprehensive testing strategies and frameworks",
    category: "Testing",
    rating: 5,
    reviews: 423,
  },
  {
    title: "API Design Handbook",
    description: "RESTful API design principles and examples",
    category: "API",
    rating: 4,
    reviews: 156,
  },
  {
    title: "Frontend Architecture",
    description: "Scalable frontend architecture patterns",
    category: "Architecture",
    rating: 5,
    reviews: 298,
  },
  {
    title: "Distributed Systems Notes",
    description: "Consensus, replication, and fault-tolerance fundamentals",
    category: "Systems",
    rating: 5,
    reviews: 314,
  },
  {
    title: "Database Indexing Guide",
    description: "Practical B-tree, GIN, and query plan tuning reference",
    category: "Databases",
    rating: 4,
    reviews: 221,
  },
];

export const DISCOVERY_ITEMS = [
  {
    title: "Neural Network Visualizer",
    description: "Interactive visualization of neural networks",
    tags: ["AI", "Visualization", "Education"],
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop",
    likes: 234,
  },
  {
    title: "Code Analytics Dashboard",
    description: "Real-time code quality metrics dashboard",
    tags: ["Analytics", "Dashboard", "Metrics"],
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop",
    likes: 189,
  },
  {
    title: "Smart Code Editor",
    description: "AI-powered code completion and suggestions",
    tags: ["Editor", "AI", "Productivity"],
    image:
      "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&h=300&fit=crop",
    likes: 312,
  },
  {
    title: "DevOps Pipeline Builder",
    description: "Visual CI/CD pipeline configuration tool",
    tags: ["DevOps", "CI/CD", "Automation"],
    image:
      "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400&h=300&fit=crop",
    likes: 156,
  },
  {
    title: "Database Schema Designer",
    description: "Intuitive database schema modeling tool",
    tags: ["Database", "Design", "Schema"],
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&h=300&fit=crop",
    likes: 278,
  },
  {
    title: "API Documentation Generator",
    description: "Auto-generate beautiful API docs from code",
    tags: ["API", "Docs", "Generator"],
    image:
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=300&fit=crop",
    likes: 201,
  },
  {
    title: "Edge Latency Profiler",
    description: "Inspect flamegraphs and edge latency across regions",
    tags: ["Performance", "Edge", "Telemetry"],
    image: discoveryEdgeImg.src,
    likes: 264,
  },
  {
    title: "WebAssembly Sandbox",
    description: "Run and benchmark portable binary modules in the browser",
    tags: ["Wasm", "Compiler", "Runtime"],
    image: discoveryWasmImg.src,
    likes: 349,
  },
];

export const TEAM_PROJECT_ITEMS = TEAMS_DATA.flatMap((team) =>
  team.teamProjects.map((project) => ({
    id: `${team.id}-${project.id}`,
    teamId: team.id,
    teamName: team.name,
    title: project.name,
    description: project.description,
    language: project.language,
    stars: project.stars,
    forks: project.forks,
    issues: project.issues,
    pullRequests: project.pullRequests,
    image: project.coverImage,
  }))
);
