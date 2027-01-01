"use client";

import { useMemo, useState } from "react";
import { FeedComposer } from "@/components/feed/feed-composer";
import { FeedPostCard } from "@/components/feed/feed-post-card";
import { FeedLeftRail, FeedRightRail } from "@/components/feed/feed-sidebars";
import {
  ClearFiltersButton,
  FilterBar,
  FilterDivider,
  FilterPills,
  SearchInput,
} from "@/components/ui/filter-bar";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import { DEVELOPER_PROFILES, OWN_PROFILE } from "@/lib/developers";
import { cn } from "@/lib/utils";
import {
  INITIAL_FEED_POSTS,
  POST_CATEGORY_FILTERS,
  type FeedComment,
  type FeedFilterValue,
  type FeedPost,
  type FeedSortValue,
  type ReactionType,
} from "./feed-data";

export interface FeedPageProps {
  currentUser?: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    headline?: string;
    followers?: number;
    connections?: number;
  };
}

const INITIAL_FOLLOWED = DEVELOPER_PROFILES.filter((d) => d.isFollowing).map(
  (d) => d.id
);

const INITIAL_VISIBLE_COUNT = 6;

export default function FeedPage({ currentUser }: FeedPageProps) {
  const userProfile = currentUser || OWN_PROFILE;

  const newPost = {
    id: `post-${Date.now()}`,
    authorId: userProfile.id,
    authorName: userProfile.name || "You",
    authorUsername: userProfile.username || "me",
    authorHeadline: userProfile.headline || "",
    authorAvatar: userProfile.avatar || "",
    degree: "You",
    timestamp: "Just now",
    minutesAgo: 0,
    category: "update" as const,
    content: "",
    topics: ["Engineering"],
    attachment: undefined,
    reactions: { like: 1, celebrate: 0, insightful: 0 },
    reposts: 0,
    comments: [],
  };
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FeedFilterValue>("all");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<FeedSortValue>("top");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const [followedIds, setFollowedIds] = useState<Set<string>>(
    () => new Set(INITIAL_FOLLOWED)
  );
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(
    () => new Set(["post-2"])
  );
  const [userReactions, setUserReactions] = useState<
    Record<string, ReactionType | null>
  >({});
  const [repostedIds, setRepostedIds] = useState<Set<string>>(() => new Set());
  const [pollVotes, setPollVotes] = useState<Record<string, string>>({});
  const [starredProjects, setStarredProjects] = useState<Set<string>>(
    () => new Set()
  );
  const [hiddenPostIds, setHiddenPostIds] = useState<Set<string>>(
    () => new Set()
  );

  const baseFollowingCount = INITIAL_FOLLOWED.length;
  const connectionsCount =
    (userProfile.connections || 0) + (followedIds.size - baseFollowingCount);

  const handleCreatePost = (newPost: FeedPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setActiveFilter("all");
    setActiveTopic(null);
    setSearchQuery("");
    setSortBy("recent");
  };

  const handleToggleFollow = (authorId: string, authorName: string) => {
    setFollowedIds((prev) => {
      const next = new Set(prev);
      const willFollow = !next.has(authorId);
      if (willFollow) {
        next.add(authorId);
        toast(`Following ${authorName}.`);
      } else {
        next.delete(authorId);
        toast(`Unfollowed ${authorName}.`, "info");
      }
      return next;
    });
  };

  const handleToggleSave = (postId: string) => {
    setSavedPostIds((prev) => {
      const next = new Set(prev);
      const willSave = !next.has(postId);
      if (willSave) {
        next.add(postId);
        toast("Post saved to your bookmarks.");
      } else {
        next.delete(postId);
        toast("Post removed from saved items.", "info");
      }
      return next;
    });
  };

  const handleReact = (postId: string, reaction: ReactionType) => {
    setUserReactions((prev) => {
      const current = prev[postId];
      const nextReaction = current === reaction ? null : reaction;
      return { ...prev, [postId]: nextReaction };
    });
  };

  const handleRepost = (postId: string) => {
    setRepostedIds((prev) => {
      const next = new Set(prev);
      const willRepost = !next.has(postId);
      if (willRepost) {
        next.add(postId);
        toast("Reposted to your network.");
      } else {
        next.delete(postId);
        toast("Repost removed.", "info");
      }
      return next;
    });
  };

  const handleAddComment = (postId: string, comment: FeedComment) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, comment] }
          : post
      )
    );
    toast("Comment posted.");
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPollVotes((prev) => ({ ...prev, [postId]: optionId }));
    toast("Vote recorded.");
  };

  const handleToggleStarProject = (projectId: string, name: string) => {
    setStarredProjects((prev) => {
      const next = new Set(prev);
      const willStar = !next.has(projectId);
      if (willStar) {
        next.add(projectId);
        toast(`Starred ${name}.`);
      } else {
        next.delete(projectId);
        toast(`Removed star from ${name}.`, "info");
      }
      return next;
    });
  };

  const handleSelectTopic = (topic: string) => {
    setActiveTopic((prev) =>
      prev?.toLowerCase() === topic.toLowerCase() ? null : topic
    );
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const handleHidePost = (postId: string) => {
    setHiddenPostIds((prev) => {
      const next = new Set(prev);
      next.add(postId);
      return next;
    });
    toast("Post hidden from your feed.", "info");
  };

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = posts.filter((post) => {
      if (hiddenPostIds.has(post.id)) return false;

      if (activeFilter === "following") {
        if (post.authorId !== "me" && !followedIds.has(post.authorId)) {
          return false;
        }
      } else if (activeFilter === "saved") {
        if (!savedPostIds.has(post.id)) return false;
      } else if (activeFilter !== "all") {
        if (post.category !== activeFilter) return false;
      }

      if (activeTopic) {
        const normalizedTopic = activeTopic.toLowerCase();
        const hasTopic =
          post.topics.some((t) => t.toLowerCase() === normalizedTopic) ||
          post.content.toLowerCase().includes(normalizedTopic);
        if (!hasTopic) return false;
      }

      if (!query) return true;

      const haystack = [
        post.authorName,
        post.authorHeadline,
        post.content,
        ...post.topics,
        post.attachment?.kind === "project" ? post.attachment.name : "",
        post.attachment?.kind === "job"
          ? `${post.attachment.title} ${post.attachment.company}`
          : "",
        post.attachment?.kind === "marketplace" ? post.attachment.title : "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    const sorted = [...matches];
    if (sortBy === "recent") {
      sorted.sort((a, b) => a.minutesAgo - b.minutesAgo);
    } else {
      sorted.sort((a, b) => {
        const scoreA =
          a.reactions.like +
          a.reactions.celebrate +
          a.reactions.insightful +
          a.comments.length * 3 +
          a.reposts * 2;
        const scoreB =
          b.reactions.like +
          b.reactions.celebrate +
          b.reactions.insightful +
          b.comments.length * 3 +
          b.reposts * 2;
        return scoreB - scoreA;
      });
    }

    return sorted;
  }, [
    posts,
    hiddenPostIds,
    activeFilter,
    activeTopic,
    searchQuery,
    sortBy,
    followedIds,
    savedPostIds,
  ]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMorePosts = visiblePosts.length < filteredPosts.length;
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    activeFilter !== "all" ||
    Boolean(activeTopic);

  const resetAllFilters = () => {
    setSearchQuery("");
    setActiveFilter("all");
    setActiveTopic(null);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[256px_minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)_300px]">
      <div className="hidden lg:block">
        <FeedLeftRail
          connectionsCount={connectionsCount}
          savedCount={savedPostIds.size}
          activeFilter={activeFilter}
          onSelectFilter={(filter) => {
            setActiveFilter(filter);
            setVisibleCount(INITIAL_VISIBLE_COUNT);
          }}
        />
      </div>

      <div className="min-w-0 space-y-4">
        <FeedComposer onCreatePost={handleCreatePost} userProfile={userProfile} />

        <FilterBar>
          <SearchInput
            placeholder="Search posts, engineers, #topics, or repos..."
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value);
              setVisibleCount(INITIAL_VISIBLE_COUNT);
            }}
          />
          <FilterDivider />
          <div className="overflow-x-auto no-scrollbar">
            <FilterPills
              options={POST_CATEGORY_FILTERS}
              value={activeFilter}
              onChange={(value) => {
                setActiveFilter(value);
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
            />
          </div>
          <ClearFiltersButton
            visible={hasActiveFilters}
            onClick={resetAllFilters}
          />
        </FilterBar>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-fg-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums">
              {filteredPosts.length}{" "}
              {filteredPosts.length === 1 ? "post" : "posts"}
            </span>
            {activeTopic && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-accent font-semibold">
                  <span>#{activeTopic}</span>
                  <button
                    type="button"
                    onClick={() => setActiveTopic(null)}
                    aria-label={`Clear topic ${activeTopic}`}
                    className="text-fg-muted hover:text-fg cursor-pointer"
                  >
                    <Octicon name="x" className="h-3 w-3" />
                  </button>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-fg-subtle">Sort by:</span>
            <button
              type="button"
              onClick={() => setSortBy("top")}
              className={cn(
                "px-2 py-1 text-xs font-semibold transition-colors cursor-pointer",
                sortBy === "top"
                  ? "text-fg underline underline-offset-4 decoration-accent"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              Top
            </button>
            <span aria-hidden="true" className="text-border">
              /
            </span>
            <button
              type="button"
              onClick={() => setSortBy("recent")}
              className={cn(
                "px-2 py-1 text-xs font-semibold transition-colors cursor-pointer",
                sortBy === "recent"
                  ? "text-fg underline underline-offset-4 decoration-accent"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              Recent
            </button>
          </div>
        </div>

        {visiblePosts.length === 0 ? (
          <div className="border border-border bg-panel p-10 text-center">
            <p className="text-sm font-semibold text-fg">
              No posts match your current feed filter
            </p>
            <p className="mt-1.5 text-xs text-fg-muted">
              Try clearing your search query or switching back to all network updates.
            </p>
            <div className="mt-5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={resetAllFilters}
                className="cursor-pointer"
              >
                Reset feed filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <FeedPostCard
                key={post.id}
                post={post}
                isFollowing={followedIds.has(post.authorId)}
                isSaved={savedPostIds.has(post.id)}
                userReaction={userReactions[post.id] ?? null}
                isReposted={repostedIds.has(post.id)}
                selectedPollOption={pollVotes[post.id]}
                starredProjects={starredProjects}
                onToggleFollow={handleToggleFollow}
                onToggleSave={handleToggleSave}
                onReact={handleReact}
                onRepost={handleRepost}
                onAddComment={handleAddComment}
                onVotePoll={handleVotePoll}
                onToggleStarProject={handleToggleStarProject}
                onSelectTopic={handleSelectTopic}
                onHidePost={handleHidePost}
              />
            ))}

            {hasMorePosts && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) => prev + INITIAL_VISIBLE_COUNT)
                  }
                  className="flex h-11 w-full items-center justify-center border border-border bg-panel text-xs font-semibold uppercase tracking-wider text-fg-muted transition-colors hover:border-border-emphasis hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  Load more updates ({filteredPosts.length - visiblePosts.length} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-2 xl:col-span-1">
        <FeedRightRail
          followedIds={followedIds}
          activeTopic={activeTopic}
          onToggleFollow={handleToggleFollow}
          onSelectTopic={handleSelectTopic}
        />
      </div>
    </div>
  );
}
