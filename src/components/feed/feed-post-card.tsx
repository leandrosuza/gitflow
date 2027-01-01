"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { FeedAvatar } from "@/components/feed/feed-avatar";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import { useDismissable } from "@/lib/use-dismissable";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { cn } from "@/lib/utils";
import { OWN_PROFILE } from "@/lib/developers";
import type {
  FeedComment,
  FeedPost,
  PostAttachment,
  ReactionType,
} from "@/app/(app)/feed/feed-data";

const REACTION_OPTIONS: {
  type: ReactionType;
  label: string;
  icon: "thumbsup" | "sparkle" | "heart";
  activeClass: string;
}[] = [
  {
    type: "like",
    label: "Like",
    icon: "thumbsup",
    activeClass: "text-accent",
  },
  {
    type: "celebrate",
    label: "Celebrate",
    icon: "sparkle",
    activeClass: "text-success-fg",
  },
  {
    type: "insightful",
    label: "Insightful",
    icon: "heart",
    activeClass: "text-attention",
  },
];

const CATEGORY_LABELS: Record<FeedPost["category"], string> = {
  update: "Update",
  project: "Project Launch",
  engineering: "Engineering",
  hiring: "Hiring",
};

function MediaAttachmentImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center bg-canvas-inset text-xs text-fg-muted">
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className="aspect-[16/9] w-full object-cover bg-canvas-inset"
    />
  );
}

function PostAttachmentView({
  attachment,
  starredProjects,
  onToggleStarProject,
  selectedPollOption,
  onVotePoll,
}: {
  attachment: PostAttachment;
  starredProjects: Set<string>;
  onToggleStarProject: (projectId: string, name: string) => void;
  selectedPollOption?: string;
  onVotePoll: (optionId: string) => void;
}) {
  const [copiedCode, triggerCopiedCode] = useTimedFlag(1600);

  if (attachment.kind === "image") {
    const inner = (
      <div className="overflow-hidden border border-border-muted bg-canvas-inset">
        <MediaAttachmentImage
          src={attachment.image}
          alt={attachment.caption || "Feed post media"}
        />
        {(attachment.caption || attachment.badgeLabel) && (
          <div className="flex items-center justify-between gap-3 border-t border-border-muted bg-bg-muted/70 px-4 py-2.5">
            <p className="min-w-0 truncate text-xs text-fg-muted">
              {attachment.caption}
            </p>
            {attachment.badgeLabel && (
              <span className="shrink-0 text-xs font-semibold text-accent whitespace-nowrap">
                {attachment.badgeLabel}
              </span>
            )}
          </div>
        )}
      </div>
    );

    if (attachment.href) {
      return (
        <Link
          href={attachment.href}
          className="block transition-colors hover:border-border-emphasis"
        >
          {inner}
        </Link>
      );
    }

    return inner;
  }

  if (attachment.kind === "project") {
    const isStarred = starredProjects.has(attachment.projectId);
    const totalStars = attachment.stars + (isStarred ? 1 : 0);

    return (
      <div className="overflow-hidden border border-border-muted bg-canvas-inset">
        {attachment.image && (
          <Link href={`/projects/${attachment.projectId}`} className="block">
            <MediaAttachmentImage src={attachment.image} alt={attachment.name} />
          </Link>
        )}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-fg-muted">
              <Octicon name="repo" className="h-3.5 w-3.5 shrink-0 text-accent" />
              <Link
                href={`/projects/${attachment.projectId}`}
                className="truncate font-mono font-semibold text-fg hover:text-accent hover:underline"
              >
                {attachment.owner}/{attachment.name}
              </Link>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{attachment.language}</span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-fg-muted">
              {attachment.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onToggleStarProject(attachment.projectId, attachment.name)
              }
              aria-pressed={isStarred}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 border px-2.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap",
                isStarred
                  ? "border-attention/50 bg-attention-muted text-attention"
                  : "border-border-muted bg-panel text-fg-muted hover:border-border-emphasis hover:text-fg"
              )}
            >
              <Octicon name="star" className="h-3.5 w-3.5" />
              <span>{totalStars.toLocaleString("en-US")}</span>
            </button>
            <Link
              href={`/projects/${attachment.projectId}`}
              className="inline-flex h-8 items-center border border-border-muted bg-panel px-3 text-xs font-semibold text-fg transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
            >
              View repo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (attachment.kind === "code") {
    const handleCopyCode = async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(attachment.code);
        }
      } catch {
        toast("Snippet ready to copy.");
      }
      triggerCopiedCode();
      toast(`Copied ${attachment.filename}.`);
    };

    return (
      <div className="overflow-hidden border border-border-muted bg-canvas-inset">
        <div className="flex items-center justify-between border-b border-border-muted bg-bg-muted/70 px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
            <span className="truncate font-mono text-fg">{attachment.filename}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{attachment.language}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg cursor-pointer whitespace-nowrap"
          >
            <Octicon
              name={copiedCode ? "check" : "link"}
              className={cn("h-3 w-3", copiedCode && "text-success-fg")}
            />
            <span>{copiedCode ? "Copied" : "Copy"}</span>
          </button>
        </div>
        <pre className="primer-scrollbar overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-fg">
          <code>{attachment.code}</code>
        </pre>
      </div>
    );
  }

  if (attachment.kind === "poll") {
    const totalVotes =
      attachment.options.reduce((sum, opt) => sum + opt.votes, 0) +
      (selectedPollOption ? 1 : 0);

    return (
      <div className="border border-border-muted bg-canvas-inset p-4">
        <p className="text-sm font-semibold text-fg">{attachment.question}</p>
        <div className="mt-3 space-y-2">
          {attachment.options.map((option) => {
            const isSelected = selectedPollOption === option.id;
            const votes = option.votes + (isSelected ? 1 : 0);
            const pct =
              totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onVotePoll(option.id)}
                className={cn(
                  "relative flex w-full items-center justify-between gap-3 overflow-hidden border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer",
                  isSelected
                    ? "border-accent text-fg"
                    : "border-border-muted text-fg-muted hover:border-border-emphasis hover:text-fg"
                )}
              >
                {selectedPollOption && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 left-0 transition-all duration-300",
                      isSelected ? "bg-accent/20" : "bg-panel-hover/70"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2 font-medium">
                  {isSelected && (
                    <Octicon name="check" className="h-3.5 w-3.5 shrink-0 text-accent" />
                  )}
                  <span>{option.label}</span>
                </span>
                {selectedPollOption && (
                  <span className="relative z-10 shrink-0 font-mono text-xs font-semibold text-fg tabular-nums">
                    {pct}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-fg-subtle tabular-nums">
          <span>{totalVotes.toLocaleString("en-US")} votes</span>
          <span aria-hidden="true">·</span>
          <span>{attachment.closesIn}</span>
        </div>
      </div>
    );
  }

  if (attachment.kind === "job") {
    return (
      <div className="flex flex-col gap-3 border border-border-muted bg-canvas-inset p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
            <span className="font-semibold text-fg">{attachment.company}</span>
            <span aria-hidden="true">·</span>
            <span>{attachment.workType}</span>
            <span aria-hidden="true">·</span>
            <span>{attachment.employmentType}</span>
          </div>
          <Link
            href={`/jobs/${attachment.jobId}`}
            className="mt-1 block text-sm font-semibold text-fg hover:text-accent hover:underline"
          >
            {attachment.title}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-fg-muted tabular-nums">
            <span>{attachment.location}</span>
            <span aria-hidden="true">·</span>
            <span className="text-success-fg">{attachment.salaryRange}</span>
          </div>
        </div>

        <Link
          href={`/jobs/${attachment.jobId}`}
          className="inline-flex h-9 shrink-0 items-center justify-center border border-accent bg-accent-subtle px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent-emphasis hover:text-white whitespace-nowrap"
        >
          View role
        </Link>
      </div>
    );
  }

  if (attachment.kind === "marketplace") {
    return (
      <div className="overflow-hidden border border-border-muted bg-canvas-inset">
        {attachment.image && (
          <Link href={`/marketplace/${attachment.listingId}`} className="block">
            <MediaAttachmentImage src={attachment.image} alt={attachment.title} />
          </Link>
        )}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
              <span className="capitalize text-accent font-semibold">
                {attachment.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{attachment.highlight}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{attachment.rating.toFixed(1)} rating</span>
            </div>
            <Link
              href={`/marketplace/${attachment.listingId}`}
              className="mt-1 block text-sm font-semibold text-fg hover:text-accent hover:underline"
            >
              {attachment.title}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-sm font-bold text-fg tabular-nums">
              {attachment.price === 0 ? "Free" : `$${attachment.price}`}
            </span>
            <Link
              href={`/marketplace/${attachment.listingId}`}
              className="inline-flex h-8 items-center border border-border-muted bg-panel px-3 text-xs font-semibold text-fg transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export function FeedPostCard({
  post,
  isFollowing,
  isSaved,
  userReaction,
  isReposted,
  selectedPollOption,
  starredProjects,
  onToggleFollow,
  onToggleSave,
  onReact,
  onRepost,
  onAddComment,
  onVotePoll,
  onToggleStarProject,
  onSelectTopic,
  onHidePost,
}: {
  post: FeedPost;
  isFollowing: boolean;
  isSaved: boolean;
  userReaction: ReactionType | null;
  isReposted: boolean;
  selectedPollOption?: string;
  starredProjects: Set<string>;
  onToggleFollow: (authorId: string, authorName: string) => void;
  onToggleSave: (postId: string) => void;
  onReact: (postId: string, reaction: ReactionType) => void;
  onRepost: (postId: string) => void;
  onAddComment: (postId: string, comment: FeedComment) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onToggleStarProject: (projectId: string, name: string) => void;
  onSelectTopic: (topic: string) => void;
  onHidePost: (postId: string) => void;
}) {
  const [expandedText, setExpandedText] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [likedCommentIds, setLikedCommentIds] = useState<Set<string>>(
    () => new Set()
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [reactionPickerOpen, setReactionPickerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useDismissable(menuRef, menuOpen, closeMenu);

  const authorProfileHref =
    post.authorId === "me" ? "/profile" : `/profile/${post.authorId}`;

  const totalReactions =
    post.reactions.like +
    post.reactions.celebrate +
    post.reactions.insightful +
    (userReaction ? 1 : 0);

  const totalReposts = post.reposts + (isReposted ? 1 : 0);

  const isLongText = post.content.length > 260;
  const displayedText =
    isLongText && !expandedText
      ? `${post.content.slice(0, 250).trimEnd()}...`
      : post.content;

  const activeReactionMeta = REACTION_OPTIONS.find(
    (item) => item.type === userReaction
  );

  const handleCopyPostLink = async () => {
    setMenuOpen(false);
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/feed#${post.id}`
        : "";
    try {
      if (navigator.clipboard?.writeText && url) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      toast("Post link ready.");
    }
    toast("Post link copied to clipboard.");
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentDraft.trim();
    if (!text) return;

    onAddComment(post.id, {
      id: `comment-${Date.now()}`,
      authorId: "me",
      authorName: OWN_PROFILE.name,
      authorRole: OWN_PROFILE.headline,
      authorAvatar: OWN_PROFILE.avatar,
      timestamp: "Just now",
      content: text,
      likes: 0,
    });
    setCommentDraft("");
    setCommentsOpen(true);
  };

  const toggleCommentLike = (commentId: string) => {
    setLikedCommentIds((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      return next;
    });
  };

  return (
    <article
      id={post.id}
      className="border border-border bg-panel transition-colors hover:border-border-emphasis"
    >
      {post.contextNote && (
        <div className="flex items-center justify-between border-b border-border-muted px-4 py-2 text-xs text-fg-muted">
          <span>{post.contextNote}</span>
          <span className="text-fg-subtle">{CATEGORY_LABELS[post.category]}</span>
        </div>
      )}

      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Link href={authorProfileHref} className="shrink-0">
              <FeedAvatar
                name={post.authorName}
                src={post.authorAvatar}
                size="md"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <Link
                  href={authorProfileHref}
                  className="text-sm font-semibold text-fg hover:text-accent hover:underline"
                >
                  {post.authorName}
                </Link>
                <span aria-hidden="true" className="text-xs text-fg-subtle">
                  ·
                </span>
                <span className="text-xs text-fg-subtle">{post.degree}</span>
              </div>
              <p className="truncate text-xs text-fg-muted">
                {post.authorHeadline}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-subtle">
                <span className="tabular-nums">{post.timestamp}</span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS[post.category]}</span>
              </div>
            </div>
          </div>

          <div ref={menuRef} className="relative flex shrink-0 items-center gap-1.5">
            {post.authorId !== "me" && (
              <button
                type="button"
                onClick={() => onToggleFollow(post.authorId, post.authorName)}
                className={cn(
                  "inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap",
                  isFollowing
                    ? "text-fg-muted hover:bg-panel-hover hover:text-fg"
                    : "text-accent hover:bg-accent-subtle"
                )}
              >
                <Octicon
                  name={isFollowing ? "check" : "plus"}
                  className="h-3.5 w-3.5"
                />
                <span>{isFollowing ? "Following" : "Follow"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Post actions"
              aria-expanded={menuOpen}
              className="flex h-8 w-8 items-center justify-center text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
            >
              <Octicon name="kebabHorizontal" className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-9 z-30 w-44 border border-border bg-overlay py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleSave(post.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  <Octicon name="bookmark" className="h-3.5 w-3.5" />
                  <span>{isSaved ? "Remove bookmark" : "Save post"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPostLink}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  <Octicon name="link" className="h-3.5 w-3.5" />
                  <span>Copy link to post</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onHidePost(post.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-fg-muted transition-colors hover:bg-panel-hover hover:text-danger-fg cursor-pointer"
                >
                  <Octicon name="x" className="h-3.5 w-3.5" />
                  <span>Hide from feed</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3.5 space-y-3">
          <p className="whitespace-pre-line text-sm leading-relaxed text-fg">
            {displayedText}
            {isLongText && (
              <button
                type="button"
                onClick={() => setExpandedText((prev) => !prev)}
                className="ml-1.5 text-xs font-semibold text-fg-muted hover:text-accent hover:underline cursor-pointer"
              >
                {expandedText ? "see less" : "see more"}
              </button>
            )}
          </p>

          {post.topics.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {post.topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => onSelectTopic(topic)}
                  className="font-medium text-accent hover:underline cursor-pointer"
                >
                  #{topic}
                </button>
              ))}
            </div>
          )}

          {post.attachment && (
            <div className="pt-1">
              <PostAttachmentView
                attachment={post.attachment}
                starredProjects={starredProjects}
                onToggleStarProject={onToggleStarProject}
                selectedPollOption={selectedPollOption}
                onVotePoll={(optionId) => onVotePoll(post.id, optionId)}
              />
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-muted pb-3 text-xs text-fg-muted tabular-nums">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center -space-x-1">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-emphasis text-white">
                <Octicon name="thumbsup" className="h-2.5 w-2.5" />
              </span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success text-white">
                <Octicon name="sparkle" className="h-2.5 w-2.5" />
              </span>
            </span>
            <span>{totalReactions.toLocaleString("en-US")} reactions</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommentsOpen((prev) => !prev)}
              className="hover:text-fg hover:underline cursor-pointer"
            >
              {post.comments.length.toLocaleString("en-US")} comments
            </button>
            <span aria-hidden="true">·</span>
            <span>{totalReposts.toLocaleString("en-US")} reposts</span>
          </div>
        </div>

        <div className="relative mt-1 grid grid-cols-4 gap-1 pt-1">
          <div
            className="relative"
            onMouseEnter={() => setReactionPickerOpen(true)}
            onMouseLeave={() => setReactionPickerOpen(false)}
          >
            {reactionPickerOpen && (
              <div className="absolute bottom-full left-0 z-20 mb-1 flex items-center gap-1 border border-border bg-overlay p-1 shadow-lg">
                {REACTION_OPTIONS.map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => {
                      onReact(post.id, option.type);
                      setReactionPickerOpen(false);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-panel-hover cursor-pointer whitespace-nowrap",
                      userReaction === option.type
                        ? option.activeClass
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    <Octicon name={option.icon} className="h-3.5 w-3.5" />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => onReact(post.id, userReaction ?? "like")}
              aria-pressed={Boolean(userReaction)}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-1.5 px-2 text-xs font-semibold transition-colors hover:bg-panel-hover cursor-pointer whitespace-nowrap",
                activeReactionMeta ? activeReactionMeta.activeClass : "text-fg-muted hover:text-fg"
              )}
            >
              <Octicon
                name={activeReactionMeta?.icon ?? "thumbsup"}
                className="h-4 w-4 shrink-0"
              />
              <span>{activeReactionMeta?.label ?? "Like"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            aria-expanded={commentsOpen}
            className={cn(
              "flex h-10 w-full items-center justify-center gap-1.5 px-2 text-xs font-semibold transition-colors hover:bg-panel-hover cursor-pointer whitespace-nowrap",
              commentsOpen ? "text-accent" : "text-fg-muted hover:text-fg"
            )}
          >
            <Octicon name="comment" className="h-4 w-4 shrink-0" />
            <span>Comment</span>
          </button>

          <button
            type="button"
            onClick={() => onRepost(post.id)}
            aria-pressed={isReposted}
            className={cn(
              "flex h-10 w-full items-center justify-center gap-1.5 px-2 text-xs font-semibold transition-colors hover:bg-panel-hover cursor-pointer whitespace-nowrap",
              isReposted ? "text-success-fg" : "text-fg-muted hover:text-fg"
            )}
          >
            <Octicon name="reply" className="h-4 w-4 shrink-0" />
            <span>{isReposted ? "Reposted" : "Repost"}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            aria-pressed={isSaved}
            className={cn(
              "flex h-10 w-full items-center justify-center gap-1.5 px-2 text-xs font-semibold transition-colors hover:bg-panel-hover cursor-pointer whitespace-nowrap",
              isSaved ? "text-accent" : "text-fg-muted hover:text-fg"
            )}
          >
            <Octicon name="bookmark" className="h-4 w-4 shrink-0" />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>

        {commentsOpen && (
          <div className="mt-3 space-y-4 border-t border-border-muted pt-4">
            <form onSubmit={handleSubmitComment} className="flex items-start gap-2.5">
              <FeedAvatar
                name={OWN_PROFILE.name}
                src={OWN_PROFILE.avatar}
                size="sm"
              />
              <div className="flex flex-1 gap-2">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Add a comment..."
                  className="h-9 flex-1 border border-border bg-canvas-inset px-3 text-xs text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!commentDraft.trim()}
                  className="inline-flex h-9 shrink-0 items-center bg-accent-emphasis px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  Reply
                </button>
              </div>
            </form>

            {post.comments.length === 0 ? (
              <p className="text-xs text-fg-subtle">
                No comments yet. Start the discussion above.
              </p>
            ) : (
              <div className="space-y-3">
                {post.comments.map((comment) => {
                  const commentLiked = likedCommentIds.has(comment.id);
                  const count = comment.likes + (commentLiked ? 1 : 0);
                  const commentHref =
                    comment.authorId === "me"
                      ? "/profile"
                      : `/profile/${comment.authorId}`;

                  return (
                    <div key={comment.id} className="flex items-start gap-2.5">
                      <Link href={commentHref} className="shrink-0">
                        <FeedAvatar
                          name={comment.authorName}
                          src={comment.authorAvatar}
                          size="sm"
                        />
                      </Link>
                      <div className="min-w-0 flex-1 border border-border-muted bg-canvas-inset p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={commentHref}
                              className="text-xs font-semibold text-fg hover:text-accent hover:underline"
                            >
                              {comment.authorName}
                            </Link>
                            <p className="truncate text-[11px] text-fg-subtle">
                              {comment.authorRole}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-fg-subtle tabular-nums">
                            {comment.timestamp}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-fg">
                          {comment.content}
                        </p>
                        <div className="mt-2 flex items-center gap-3 text-[11px] text-fg-muted">
                          <button
                            type="button"
                            onClick={() => toggleCommentLike(comment.id)}
                            className={cn(
                              "inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer",
                              commentLiked ? "text-accent" : "hover:text-fg"
                            )}
                          >
                            <Octicon name="thumbsup" className="h-3 w-3" />
                            <span className="tabular-nums">
                              {commentLiked ? "Liked" : "Like"}
                              {count > 0 ? ` (${count})` : ""}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
