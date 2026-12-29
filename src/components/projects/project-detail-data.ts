export interface ProjectContributor {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  contributions: number;
}

export interface ProjectComment {
  id: string;
  author: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  likes: number;
}

export const PROJECT_DATA = {
  id: "proj-1",
  name: "react-architecture",
  title: "react-architecture",
  subtitle:
    "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens",
  description: `# About the Project

react-architecture demonstrates best practices for building scalable React applications. This modular architecture is engineered to take full advantage of React 19 and Next.js, focusing on type safety and performance.

## Architecture & Technical Decisions

### Component Structure

The application follows a hierarchical component layout:

- **App Shell**: Houses the global layout and context providers
- **Feature Modules**: Each feature lives in a self-contained module
- **Shared Components**: Reusable UI primitives across the application

### Server Actions

We use Next.js Server Actions for data mutations, providing:
- End-to-end type safety between client and server
- Reduced client-side JavaScript bundle overhead
- Streaming updates for a responsive user experience

## Getting Started

\`\`\`bash
# Clone the repository
git clone https://github.com/dev/react-architecture.git

# Install dependencies
npm install

# Run in development
npm run dev

# Build for production
npm run build
\`\`\`

## Highlights

- ✅ React 19 with Server Components
- ✅ TypeScript 5.3+ in strict mode
- ✅ Tailwind CSS v4 with custom design tokens
- ✅ Unit tests with Vitest
- ✅ CI/CD with GitHub Actions`,
  language: "TypeScript",
  languageColor: "#3178c6",
  stars: 1240,
  forks: 234,
  issues: 18,
  pullRequests: 7,
  branch: "main",
  publishedAt: "2024-12-10",
  deploymentUrl: "https://react-architecture.vercel.app",
  repoUrl: "https://github.com/dev/react-architecture",
  coverImage:
    "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
  license: "MIT",
  topics: ["react", "nextjs", "typescript", "architecture"],
  stack: [
    "TypeScript",
    "React 19",
    "Next.js 15",
    "Tailwind CSS v4",
    "Vitest",
    "GitHub Actions",
  ],
  lastUpdated: "2 days ago",
  readTime: "8 min read",
};

export const AUTHOR_DATA = {
  name: "Sarah Chen",
  username: "sarahchen",
  avatar:
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
  bio: "Staff Frontend Engineer · React Architecture Team",
  followers: 1240,
  projects: 23,
};

export const PROJECT_CONTRIBUTORS: ProjectContributor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    contributions: 142,
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    contributions: 89,
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    contributions: 67,
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    contributions: 45,
  },
];

export const INITIAL_COMMENTS: ProjectComment[] = [
  {
    id: "1",
    author: "Marcus Johnson",
    authorAvatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    timestamp: "2 hours ago",
    content:
      "Great architecture! I'm using it in a personal project and the server actions organization is really well thought out.",
    likes: 12,
  },
  {
    id: "2",
    author: "Elena Rodriguez",
    authorAvatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    timestamp: "5 hours ago",
    content:
      "It would be great to add Vitest testing examples. I'd love to contribute with a PR!",
    likes: 8,
  },
];

export const TOC_ITEMS = [
  { id: "about-the-project", label: "About the Project" },
  {
    id: "architecture-technical-decisions",
    label: "Architecture & Technical Decisions",
  },
  { id: "component-structure", label: "Component Structure" },
  { id: "server-actions", label: "Server Actions" },
  { id: "getting-started", label: "Getting Started" },
  { id: "highlights", label: "Highlights" },
];
