"use client";

import { useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownContent } from "@/components/projects/markdown-content";
import {
  AUTHOR_DATA,
  INITIAL_COMMENTS,
  PROJECT_CONTRIBUTORS,
  PROJECT_DATA,
  TOC_ITEMS,
  type ProjectComment,
} from "@/components/projects/project-detail-data";
import { safeExternalUrl } from "@/lib/utils";

export default function ProjectDetailPage() {
  const [isStarred, setIsStarred] = useState(false);
  const [comments, setComments] = useState<ProjectComment[]>(INITIAL_COMMENTS);
  const [newComment, setNewComment] = useState("");

  const safeDeploymentUrl = safeExternalUrl(PROJECT_DATA.deploymentUrl);
  const safeRepoUrl = safeExternalUrl(PROJECT_DATA.repoUrl);

  const handleStarToggle = () => {
    setIsStarred((prev) => !prev);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content) return;

    setComments((prev) => [
      {
        id: `comment-${Date.now()}`,
        author: "Alex Developer",
        authorAvatar:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
        timestamp: "Just now",
        content,
        likes: 0,
      },
      ...prev,
    ]);
    setNewComment("");
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 flex flex-col gap-4">
              <Link href="/projects" className="block">
                <Button
                  variant="secondary"
                  className="w-full justify-start border-border-muted bg-panel"
                >
                  <Octicon name="arrowLeft" className="mr-2 h-4 w-4" />
                  Back to Projects
                </Button>
              </Link>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <div className="mb-3 flex items-center gap-3">
                  <img
                    src={AUTHOR_DATA.avatar}
                    alt={AUTHOR_DATA.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-fg">
                      {AUTHOR_DATA.name}
                    </p>
                    <p className="text-xs text-fg-muted">
                      @{AUTHOR_DATA.username}
                    </p>
                  </div>
                </div>
                <p className="mb-3 text-xs leading-relaxed text-fg-muted">
                  {AUTHOR_DATA.bio}
                </p>
                <div className="mb-3 flex items-center gap-4 text-xs text-fg-muted">
                  <span className="tabular-nums">
                    {AUTHOR_DATA.followers.toLocaleString("en-US")} followers
                  </span>
                  <span className="tabular-nums">
                    {AUTHOR_DATA.projects} projects
                  </span>
                </div>
                <Button
                  variant="secondary"
                  className="w-full border-border-muted bg-panel-hover text-xs"
                >
                  <Octicon name="plus" className="mr-1 h-3 w-3" />
                  Follow
                </Button>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Contributors
                </h3>
                <div className="space-y-3">
                  {PROJECT_CONTRIBUTORS.slice(0, 4).map((contributor) => (
                    <div
                      key={contributor.id}
                      className="flex items-center gap-2"
                    >
                      <img
                        src={contributor.avatar}
                        alt={contributor.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-fg">
                          {contributor.name}
                        </p>
                        <p className="text-[10px] text-fg-muted tabular-nums">
                          {contributor.contributions} commits
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main className="space-y-6">
            <article>
              <div className="mb-4 flex items-center gap-2 text-xs text-fg-muted">
                <span>Published {PROJECT_DATA.publishedAt}</span>
                <span>·</span>
                <span>{PROJECT_DATA.readTime}</span>
              </div>

              <h1 className="mb-3 text-3xl font-bold leading-tight text-fg sm:text-4xl">
                {PROJECT_DATA.title}
              </h1>

              <p className="mb-4 text-base leading-relaxed text-fg-muted">
                {PROJECT_DATA.subtitle}
              </p>

              <div className="mb-6 flex flex-wrap gap-2">
                {PROJECT_DATA.topics.map((topic) => (
                  <Badge
                    key={topic}
                    className="border border-border-muted bg-panel-hover text-xs font-medium text-accent-hover"
                  >
                    {topic.toUpperCase()}
                  </Badge>
                ))}
              </div>

              <div className="relative mb-8 overflow-hidden rounded-none border border-border-muted">
                <img
                  src={PROJECT_DATA.coverImage}
                  alt={PROJECT_DATA.name}
                  className="h-64 w-full object-cover sm:h-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg/60 to-transparent" />
              </div>

              <MarkdownContent source={PROJECT_DATA.description} />

              <div className="mt-8 flex items-center justify-between border-t border-border-muted pt-6">
                <div className="flex items-center gap-3">
                  <Button
                    variant={isStarred ? "primary" : "secondary"}
                    onClick={handleStarToggle}
                    className="gap-2"
                  >
                    <Octicon name="star" className="h-4 w-4" />
                    <span className="tabular-nums">
                      {(PROJECT_DATA.stars + (isStarred ? 1 : 0)).toLocaleString(
                        "en-US"
                      )}
                    </span>
                  </Button>
                  <Button variant="secondary" className="gap-2">
                    <Octicon name="repoForked" className="h-4 w-4" />
                    <span className="tabular-nums">
                      {PROJECT_DATA.forks.toLocaleString("en-US")}
                    </span>
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" className="gap-2">
                    <Octicon name="share" className="h-4 w-4" />
                    Share
                  </Button>
                  <Button variant="secondary">
                    <Octicon name="bookmark" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>

            <section id="comments" className="border-t border-border-muted pt-8">
              <h2 className="mb-6 text-xl font-semibold text-fg">
                Comments ({comments.length})
              </h2>

              <form onSubmit={handleCommentSubmit} className="mb-8">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-hover">
                    <span className="text-sm font-bold text-accent-hover">A</span>
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Leave a comment or technical feedback..."
                      className="w-full resize-none rounded-none border border-border-muted bg-bg p-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent"
                      rows={3}
                    />
                    <div className="mt-2 flex justify-end">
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

              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <img
                      src={comment.authorAvatar}
                      alt={comment.author}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-sm font-semibold text-fg">
                          {comment.author}
                        </span>
                        <span className="text-xs text-fg-muted">
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="mb-2 text-sm leading-relaxed text-fg">
                        {comment.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-fg-muted">
                        <button
                          type="button"
                          className="flex items-center gap-1 transition-colors hover:text-accent-hover cursor-pointer"
                        >
                          <Octicon name="thumbsup" className="h-4 w-4" />
                          <span className="tabular-nums">{comment.likes}</span>
                        </button>
                        <button
                          type="button"
                          className="transition-colors hover:text-accent-hover cursor-pointer"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </main>

          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-4">
              <div className="rounded-none border border-border-muted bg-panel p-4">
                <div className="space-y-2">
                  <Button
                    variant={isStarred ? "primary" : "secondary"}
                    onClick={handleStarToggle}
                    className="w-full justify-start gap-2"
                  >
                    <Octicon name="star" className="h-4 w-4" />
                    <span>Star</span>
                    <span className="ml-auto tabular-nums">
                      {(PROJECT_DATA.stars + (isStarred ? 1 : 0)).toLocaleString(
                        "en-US"
                      )}
                    </span>
                  </Button>
                  <Button variant="secondary" className="w-full justify-start gap-2">
                    <Octicon name="repoForked" className="h-4 w-4" />
                    <span>Fork</span>
                    <span className="ml-auto tabular-nums">
                      {PROJECT_DATA.forks.toLocaleString("en-US")}
                    </span>
                  </Button>
                </div>
              </div>

              {(safeDeploymentUrl || safeRepoUrl) && (
                <div className="rounded-none border border-border-muted bg-panel p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    Links
                  </h3>
                  <div className="space-y-2">
                    {safeDeploymentUrl && (
                      <a
                        href={safeDeploymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                      >
                        <Octicon name="link" className="h-4 w-4" />
                        <span className="truncate">Live Demo</span>
                        <Octicon name="arrowLeft" className="ml-auto h-3 w-3 rotate-180" />
                      </a>
                    )}
                    {safeRepoUrl && (
                      <a
                        href={safeRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                      >
                        <Octicon name="repo" className="h-4 w-4" />
                        <span className="truncate">Repository</span>
                        <Octicon name="arrowLeft" className="ml-auto h-3 w-3 rotate-180" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Details
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="mb-1 text-xs text-fg-muted">Stack</p>
                    <div className="flex flex-wrap gap-1">
                      {PROJECT_DATA.stack.map((tech) => (
                        <Badge
                          key={tech}
                          className="border border-border-muted bg-panel-hover text-xs text-fg-muted"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">License</span>
                    <span className="text-fg">{PROJECT_DATA.license}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Issues</span>
                    <span className="tabular-nums text-fg">
                      {PROJECT_DATA.issues}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Pull Requests</span>
                    <span className="tabular-nums text-fg">
                      {PROJECT_DATA.pullRequests}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Updated</span>
                    <span className="text-fg">{PROJECT_DATA.lastUpdated}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Table of Contents
                </h3>
                <nav className="space-y-2">
                  {TOC_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block text-sm text-fg-muted transition-colors hover:text-accent-hover"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 space-y-4 lg:hidden">
          <div className="rounded-none border border-border-muted bg-panel p-4">
            <div className="mb-3 flex items-center gap-3">
              <img
                src={AUTHOR_DATA.avatar}
                alt={AUTHOR_DATA.name}
                className="h-12 w-12 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {AUTHOR_DATA.name}
                </p>
                <p className="text-xs text-fg-muted">@{AUTHOR_DATA.username}</p>
              </div>
            </div>
            <p className="mb-3 text-xs text-fg-muted">{AUTHOR_DATA.bio}</p>
            <Button variant="secondary" className="w-full text-xs">
              <Octicon name="plus" className="mr-1 h-3 w-3" />
              Follow
            </Button>
          </div>

          {(safeDeploymentUrl || safeRepoUrl) && (
            <div className="rounded-none border border-border-muted bg-panel p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                Quick Links
              </h3>
              <div className="space-y-2">
                {safeDeploymentUrl && (
                  <a
                    href={safeDeploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                  >
                    <Octicon name="link" className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
                {safeRepoUrl && (
                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                  >
                    <Octicon name="repo" className="h-4 w-4" />
                    <span>Repository</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
