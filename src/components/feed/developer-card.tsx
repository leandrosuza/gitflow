"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { useState } from "react";
import { getLevelFromXP, LEVEL_THRESHOLDS } from "@/lib/levels";
import { UserStatsModal } from "@/components/profile/user-stats-modal";
import Link from "next/link";

function getXPProgress(xp: number): { current: number; max: number; percentage: number } {
  const level = getLevelFromXP(xp);
  const thresholds = Object.values(LEVEL_THRESHOLDS);
  const currentIndex = thresholds.indexOf(LEVEL_THRESHOLDS[level]);
  const nextThreshold = thresholds[currentIndex + 1] || LEVEL_THRESHOLDS[level] * 2;
  const currentThreshold = LEVEL_THRESHOLDS[level];

  const currentXP = xp - currentThreshold;
  const maxXP = nextThreshold - currentThreshold;
  const percentage = Math.min((currentXP / maxXP) * 100, 100);

  return { current: currentXP, max: maxXP, percentage };
}

export interface DeveloperCardProps {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  location?: string;
  followers?: number;
  following?: number;
  repositories?: number;
  languages?: string[];
  xp?: number;
  isFollowing?: boolean;
  isOwnProfile?: boolean;
  userId?: string;
  githubRepos?: any[];
}

export function DeveloperCard({
  id,
  name,
  username,
  avatar,
  bio,
  location,
  followers = 0,
  following = 0,
  repositories = 0,
  languages = [],
  xp = 0,
  isFollowing: initialIsFollowing = false,
  isOwnProfile = false,
  userId,
  githubRepos,
}: DeveloperCardProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followingModalOpen, setFollowingModalOpen] = useState(false);
  const [reposModalOpen, setReposModalOpen] = useState(false);
  const level = getLevelFromXP(xp);
  const xpProgress = getXPProgress(xp);

  const handleFollowToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: username,
          action: isFollowing ? "unfollow" : "follow",
        }),
      });

      if (response.ok) {
        setIsFollowing(!isFollowing);
      }
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  };

  return (
    <Link
      href={`/profile?developer=${username}&from=developers`}
      className="group relative flex h-full flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300 hover:border-border-emphasis cursor-pointer"
    >
      <div className="relative flex flex-col gap-3 p-4 sm:p-5 border-b border-border/50">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0">
            {avatar ? (
              <img
                src={avatar}
                alt={name}
                className="h-full w-full rounded-full object-cover border-2 border-border/50"
              />
            ) : (
              <div className="h-full w-full rounded-full bg-panel border-2 border-border/50 flex items-center justify-center">
                <span className="text-lg sm:text-xl font-bold text-fg">
                  {name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold uppercase tracking-wider text-fg group-hover:text-accent transition-colors">
              {name}
            </h3>
            <Text variant="caption" className="block truncate text-fg-muted">
              @{username}
            </Text>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Badge tone="default" className="text-[11px] shrink-0">
            {level}
          </Badge>
          {!isOwnProfile && (
            <Button
              variant={isFollowing ? "secondary" : "primary"}
              size="sm"
              onClick={handleFollowToggle}
              className="shrink-0"
            >
              {isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </div>
      </div>

      <div className="relative flex flex-1 flex-col gap-4 p-4 sm:p-5">
        {bio && (
          <Text variant="caption" className="line-clamp-2 leading-relaxed">
            {bio}
          </Text>
        )}

        {location && (
          <div className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
            <Octicon name="location" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        )}

        {languages.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {languages.slice(0, 3).map((lang) => (
              <Badge key={lang} tone="default" className="text-[11px]">
                {lang}
              </Badge>
            ))}
            {languages.length > 3 && (
              <Badge tone="default" className="text-[11px]">
                +{languages.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] tabular-nums">
            <span className="font-semibold uppercase tracking-wider text-fg-muted">
              XP: {xp.toLocaleString("en-US")}
            </span>
            <span className="font-mono text-fg-muted">
              {xpProgress.current.toLocaleString("en-US")} / {xpProgress.max.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full bg-border/50 rounded-none overflow-hidden">
            <div
              className="h-full rounded-none bg-success-fg transition-all duration-500"
              style={{ width: `${xpProgress.percentage}%` }}
            />
          </div>
        </div>

        <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border/50 pt-4 text-xs text-fg-muted">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFollowersModalOpen(true);
            }}
            className="flex min-w-0 flex-col gap-0.5 text-left transition-colors duration-200 hover:text-accent"
          >
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon name="star" className="h-3.5 w-3.5 shrink-0 text-fg-muted transition-colors duration-200 hover:text-accent" />
              <span className="truncate transition-colors duration-200 hover:text-accent">{followers.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle transition-colors duration-200 hover:text-accent">followers</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFollowingModalOpen(true);
            }}
            className="flex min-w-0 flex-col gap-0.5 text-left transition-colors duration-200 hover:text-accent"
          >
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon name="heart" className="h-3.5 w-3.5 shrink-0 text-fg-muted transition-colors duration-200 hover:text-accent" />
              <span className="truncate transition-colors duration-200 hover:text-accent">{following.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle transition-colors duration-200 hover:text-accent">following</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setReposModalOpen(true);
            }}
            className="flex min-w-0 flex-col gap-0.5 text-left transition-colors duration-200 hover:text-accent"
          >
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon name="repo" className="h-3.5 w-3.5 shrink-0 text-fg-muted transition-colors duration-200 hover:text-accent" />
              <span className="truncate transition-colors duration-200 hover:text-accent">{repositories.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle transition-colors duration-200 hover:text-accent">repos</span>
          </button>
        </div>
      </div>

      <UserStatsModal
        isOpen={followersModalOpen}
        onClose={() => setFollowersModalOpen(false)}
        title="Followers"
        type="followers"
        userId={userId}
        username={username}
      />
      <UserStatsModal
        isOpen={followingModalOpen}
        onClose={() => setFollowingModalOpen(false)}
        title="Following"
        type="following"
        userId={userId}
        username={username}
      />
      <UserStatsModal
        isOpen={reposModalOpen}
        onClose={() => setReposModalOpen(false)}
        title="Repositories"
        type="repos"
        userId={userId}
        username={username}
        initialData={githubRepos}
      />
    </Link>
  );
}
