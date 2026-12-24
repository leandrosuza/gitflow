"use client";

import { useState, use } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface ProjectContributor {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  contributions: number;
}

interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  likes: number;
}

// Mock data - in a real app this would come from API
const PROJECT_DATA = {
  id: "proj-1",
  name: "react-architecture",
  title: "react-architecture",
  subtitle: "Modular React 19 + Next.js application architecture with typed server actions and Primer design tokens",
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
  coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
  license: "MIT",
  topics: ["react", "nextjs", "typescript", "architecture"],
  stack: ["TypeScript", "React 19", "Next.js 15", "Tailwind CSS v4", "Vitest", "GitHub Actions"],
  lastUpdated: "2 days ago",
  readTime: "8 min read",
};

const AUTHOR_DATA = {
  name: "Sarah Chen",
  username: "sarahchen",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
  bio: "Staff Frontend Engineer · React Architecture Team",
  followers: 1240,
  projects: 23,
};

const PROJECT_CONTRIBUTORS: ProjectContributor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    contributions: 142,
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    contributions: 89,
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    contributions: 67,
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    contributions: 45,
  },
];

const COMMENTS: Comment[] = [
  {
    id: "1",
    author: "Marcus Johnson",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    timestamp: "2 hours ago",
    content: "Great architecture! I'm using it in a personal project and the server actions organization is really well thought out.",
    likes: 12,
  },
  {
    id: "2",
    author: "Elena Rodriguez",
    authorAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    timestamp: "5 hours ago",
    content: "It would be great to add Vitest testing examples. I'd love to contribute with a PR!",
    likes: 8,
  },
];

const TOC_ITEMS = [
  { id: "about", label: "About the Project" },
  { id: "architecture", label: "Architecture & Technical Decisions" },
  { id: "components", label: "Component Structure" },
  { id: "server-actions", label: "Server Actions" },
  { id: "getting-started", label: "Getting Started" },
  { id: "highlights", label: "Highlights" },
];

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [isStarred, setIsStarred] = useState(false);
  const [newComment, setNewComment] = useState("");

  const handleStarToggle = () => {
    setIsStarred(!isStarred);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      setNewComment("");
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0D1117" }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 3-Column Grid */}
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          
          {/* Left Column - Floating Author Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 flex flex-col gap-4" style={{ height: "fit-content" }}>
              {/* Back Button */}
              <Link href="/projects" className="block">
                <Button variant="secondary" className="w-full justify-start" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                  <Octicon name="arrowLeft" className="h-4 w-4 mr-2" />
                  Back to Projects
                </Button>
              </Link>

              {/* Author Card */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={AUTHOR_DATA.avatar}
                    alt={AUTHOR_DATA.name}
                    className="h-12 w-12 rounded-full"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "#C9D1D9" }}>{AUTHOR_DATA.name}</p>
                    <p className="text-xs" style={{ color: "#8B949E" }}>@{AUTHOR_DATA.username}</p>
                  </div>
                </div>
                <p className="text-xs mb-3" style={{ color: "#8B949E", lineHeight: "1.5" }}>
                  {AUTHOR_DATA.bio}
                </p>
                <div className="flex items-center gap-4 text-xs mb-3" style={{ color: "#8B949E" }}>
                  <span className="tabular-nums">{AUTHOR_DATA.followers.toLocaleString("en-US")} followers</span>
                  <span className="tabular-nums">{AUTHOR_DATA.projects} projects</span>
                </div>
                <Button variant="secondary" className="w-full text-xs" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
                  <Octicon name="plus" className="h-3 w-3 mr-1" />
                  Follow
                </Button>
              </div>

              {/* Contributors */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8B949E" }}>
                  Contributors
                </h3>
                <div className="space-y-3">
                  {PROJECT_CONTRIBUTORS.slice(0, 4).map((contributor) => (
                    <div key={contributor.id} className="flex items-center gap-2">
                      <img
                        src={contributor.avatar}
                        alt={contributor.name}
                        className="h-8 w-8 rounded-full"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate" style={{ color: "#C9D1D9" }}>{contributor.name}</p>
                        <p className="text-[10px]" style={{ color: "#8B949E" }}>{contributor.contributions} commits</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Center Column - Editorial Content */}
          <main className="space-y-6">
            {/* Article Header */}
            <article>
              <div className="flex items-center gap-2 text-xs mb-4" style={{ color: "#8B949E" }}>
                <span>Published {PROJECT_DATA.publishedAt}</span>
                <span>·</span>
                <span>{PROJECT_DATA.readTime}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold mb-3" style={{ color: "#C9D1D9", lineHeight: "1.2" }}>
                {PROJECT_DATA.title}
              </h1>

              <p className="text-base mb-4" style={{ color: "#8B949E", lineHeight: "1.6" }}>
                {PROJECT_DATA.subtitle}
              </p>

              {/* Topics */}
              <div className="flex flex-wrap gap-2 mb-6">
                {PROJECT_DATA.topics.map((topic) => (
                  <Badge key={topic} className="text-xs font-medium" style={{ backgroundColor: "#21262D", color: "#58A6FF", border: "1px solid #30363D" }}>
                    {topic.toUpperCase()}
                  </Badge>
                ))}
              </div>

              {/* Cover Image */}
              <div className="relative rounded-none overflow-hidden mb-8 border" style={{ borderColor: "#30363D" }}>
                <img
                  src={PROJECT_DATA.coverImage}
                  alt={PROJECT_DATA.name}
                  className="w-full h-64 sm:h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1117]/60 to-transparent" />
              </div>

              {/* Blog Content */}
              <div 
                className="prose prose-invert max-w-none"
                style={{ 
                  color: "#C9D1D9",
                  lineHeight: "1.7",
                  maxWidth: "68ch"
                }}
              >
                <div className="space-y-6" dangerouslySetInnerHTML={{ __html: PROJECT_DATA.description.replace(/\n/g, '<br>').replace(/###/g, '<h3>').replace(/##/g, '<h2>').replace(/#/g, '<h1>').replace(/`{3}([\s\S]*?)`{3}/g, '<pre class="rounded-none p-4 text-sm overflow-x-auto" style="background-color: #161B22; border: 1px solid #30363D; border-radius: 0px;"><code>$1</code></pre>').replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded-none text-sm" style="background-color: #161B22; color: #58A6FF;">$1</code>') }} />
              </div>

              {/* Reaction Bar */}
              <div className="flex items-center justify-between pt-6 mt-8 border-t" style={{ borderColor: "#30363D" }}>
                <div className="flex items-center gap-3">
                  <Button
                    variant={isStarred ? "primary" : "secondary"}
                    onClick={handleStarToggle}
                    className="gap-2"
                    style={!isStarred ? { backgroundColor: "#21262D", borderColor: "#30363D" } : {}}
                  >
                    <Octicon name="star" className="h-4 w-4" />
                    <span className="tabular-nums">{PROJECT_DATA.stars.toLocaleString("en-US")}</span>
                  </Button>
                  <Button variant="secondary" className="gap-2" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
                    <Octicon name="repoForked" className="h-4 w-4" />
                    <span className="tabular-nums">{PROJECT_DATA.forks.toLocaleString("en-US")}</span>
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" className="gap-2" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
                    <Octicon name="share" className="h-4 w-4" />
                    Share
                  </Button>
                  <Button variant="secondary" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
                    <Octicon name="bookmark" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>

            {/* Comments Section */}
            <section className="pt-8 border-t" style={{ borderColor: "#30363D" }}>
              <h2 className="text-xl font-semibold mb-6" style={{ color: "#C9D1D9" }}>
                Comments ({COMMENTS.length})
              </h2>

              {/* New Comment Form */}
              <form onSubmit={handleCommentSubmit} className="mb-8">
                <div className="flex gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#21262D" }}>
                    <span className="text-sm font-bold" style={{ color: "#58A6FF" }}>A</span>
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Leave a comment or technical feedback..."
                      className="w-full rounded-none border p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#2F81F7]"
                      rows={3}
                      style={{ backgroundColor: "#0D1117", borderColor: "#30363D", color: "#C9D1D9" }}
                    />
                    <div className="flex justify-end mt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={!newComment.trim()}
                        className="text-sm"
                      >
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-6">
                {COMMENTS.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <img
                      src={comment.authorAvatar}
                      alt={comment.author}
                      className="h-10 w-10 rounded-full flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold" style={{ color: "#C9D1D9" }}>{comment.author}</span>
                        <span className="text-xs" style={{ color: "#8B949E" }}>{comment.timestamp}</span>
                      </div>
                      <p className="text-sm mb-2" style={{ color: "#C9D1D9", lineHeight: "1.5" }}>
                        {comment.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs" style={{ color: "#8B949E" }}>
                        <button className="flex items-center gap-1 hover:text-[#58A6FF] transition-colors">
                          <Octicon name="thumbsup" className="h-4 w-4" />
                          <span className="tabular-nums">{comment.likes}</span>
                        </button>
                        <button className="hover:text-[#58A6FF] transition-colors">Reply</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </main>

          {/* Right Column - Floating Post Details Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-4" style={{ height: "fit-content" }}>
              {/* Quick Actions */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <div className="space-y-2">
                  <Button
                    variant={isStarred ? "primary" : "secondary"}
                    onClick={handleStarToggle}
                    className="w-full justify-start gap-2"
                    style={!isStarred ? { backgroundColor: "#21262D", borderColor: "#30363D" } : {}}
                  >
                    <Octicon name="star" className="h-4 w-4" />
                    <span>Star</span>
                    <span className="ml-auto tabular-nums">{PROJECT_DATA.stars.toLocaleString("en-US")}</span>
                  </Button>
                  <Button variant="secondary" className="w-full justify-start gap-2" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
                    <Octicon name="repoForked" className="h-4 w-4" />
                    <span>Fork</span>
                    <span className="ml-auto tabular-nums">{PROJECT_DATA.forks.toLocaleString("en-US")}</span>
                  </Button>
                </div>
              </div>

              {/* Links */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8B949E" }}>
                  Links
                </h3>
                <div className="space-y-2">
                  <a
                    href={PROJECT_DATA.deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:text-[#58A6FF] transition-colors"
                    style={{ color: "#C9D1D9" }}
                  >
                    <Octicon name="link" className="h-4 w-4" />
                    <span className="truncate">Live Demo</span>
                    <Octicon name="arrowLeft" className="h-3 w-3 ml-auto rotate-180" />
                  </a>
                  <a
                    href={PROJECT_DATA.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:text-[#58A6FF] transition-colors"
                    style={{ color: "#C9D1D9" }}
                  >
                    <Octicon name="repo" className="h-4 w-4" />
                    <span className="truncate">Repository</span>
                    <Octicon name="arrowLeft" className="h-3 w-3 ml-auto rotate-180" />
                  </a>
                </div>
              </div>

              {/* Metadata */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8B949E" }}>
                  Details
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs mb-1" style={{ color: "#8B949E" }}>Stack</p>
                    <div className="flex flex-wrap gap-1">
                      {PROJECT_DATA.stack.map((tech) => (
                        <Badge key={tech} className="text-xs" style={{ backgroundColor: "#21262D", color: "#8B949E", border: "1px solid #30363D" }}>
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "#8B949E" }}>License</span>
                    <span style={{ color: "#C9D1D9" }}>{PROJECT_DATA.license}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "#8B949E" }}>Issues</span>
                    <span className="tabular-nums" style={{ color: "#C9D1D9" }}>{PROJECT_DATA.issues}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "#8B949E" }}>Pull Requests</span>
                    <span className="tabular-nums" style={{ color: "#C9D1D9" }}>{PROJECT_DATA.pullRequests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "#8B949E" }}>Updated</span>
                    <span style={{ color: "#C9D1D9" }}>{PROJECT_DATA.lastUpdated}</span>
                  </div>
                </div>
              </div>

              {/* Table of Contents */}
              <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8B949E" }}>
                  Table of Contents
                </h3>
                <nav className="space-y-2">
                  {TOC_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block text-sm hover:text-[#58A6FF] transition-colors"
                      style={{ color: "#8B949E" }}
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile Author Card (visible only on mobile/tablet) */}
        <div className="lg:hidden mt-8 space-y-4">
          <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
            <div className="flex items-center gap-3 mb-3">
              <img
                src={AUTHOR_DATA.avatar}
                alt={AUTHOR_DATA.name}
                className="h-12 w-12 rounded-full"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold" style={{ color: "#C9D1D9" }}>{AUTHOR_DATA.name}</p>
                <p className="text-xs" style={{ color: "#8B949E" }}>@{AUTHOR_DATA.username}</p>
              </div>
            </div>
            <p className="text-xs mb-3" style={{ color: "#8B949E" }}>
              {AUTHOR_DATA.bio}
            </p>
            <Button variant="secondary" className="w-full text-xs" style={{ backgroundColor: "#21262D", borderColor: "#30363D" }}>
              <Octicon name="plus" className="h-3 w-3 mr-1" />
              Follow
            </Button>
          </div>

          {/* Mobile Links & Details */}
          <div className="rounded-none border p-4" style={{ backgroundColor: "#161B22", borderColor: "#30363D" }}>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8B949E" }}>
              Quick Links
            </h3>
            <div className="space-y-2">
              <a
                href={PROJECT_DATA.deploymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm hover:text-[#58A6FF] transition-colors"
                style={{ color: "#C9D1D9" }}
              >
                <Octicon name="link" className="h-4 w-4" />
                <span>Live Demo</span>
              </a>
              <a
                href={PROJECT_DATA.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm hover:text-[#58A6FF] transition-colors"
                style={{ color: "#C9D1D9" }}
              >
                <Octicon name="repo" className="h-4 w-4" />
                <span>Repository</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
