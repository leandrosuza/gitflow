"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { useState, useEffect } from "react";
import { getLevelFromXP } from "@/lib/levels";
import { UserStatsModal } from "@/components/profile/user-stats-modal";

export interface DeveloperCardProps {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  location?: string;
  teamsCount?: number;
  languages?: string[];
  xp?: number;
  isOwnProfile?: boolean;
  userId?: string;
  githubRepos?: any[];
  githubUsername?: string;
  onFollowChange?: (username: string, isFollowing: boolean, followerCount: number) => void;
  initialFollowingStatus?: boolean;
  initialFollowersCount?: number;
}

export function DeveloperCard({
  id,
  name,
  username,
  avatar,
  bio,
  location,
  teamsCount = 0,
  languages = [],
  xp = 0,
  isOwnProfile = false,
  userId,
  githubRepos,
  githubUsername,
  onFollowChange,
  initialFollowingStatus = false,
  initialFollowersCount,
}: DeveloperCardProps) {
  const [githubData, setGithubData] = useState<{ followers: number; following: number; repos: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(initialFollowingStatus);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followingModalOpen, setFollowingModalOpen] = useState(false);
  const [reposModalOpen, setReposModalOpen] = useState(false);
  const [teamsModalOpen, setTeamsModalOpen] = useState(false);
  const level = getLevelFromXP(xp);

  // Fetch GitHub data on mount
  useEffect(() => {
    if (githubUsername) {
      console.log("[DeveloperCard] Fetching GitHub data for:", githubUsername);
      setIsLoading(true);
      fetch(`/api/github/user/${githubUsername}`)
        .then(res => res.json())
        .then(data => {
          console.log("[DeveloperCard] GitHub data received:", {
            username: githubUsername,
            followers: data.followers,
            following: data.following,
            repos: data.public_repos,
          });
          setGithubData({
            followers: data.followers,
            following: data.following,
            repos: data.public_repos,
          });
          setIsLoading(false);
        })
        .catch(err => {
          console.error("[DeveloperCard] Failed to fetch GitHub data:", err);
          setIsLoading(false);
        });
    }
  }, [githubUsername]);

  // Update following status when prop changes
  useEffect(() => {
    setIsFollowing(initialFollowingStatus);
  }, [initialFollowingStatus]);

  const handleFollow = async () => {
    if (!githubUsername) return;

    setIsFollowLoading(true);
    try {
      const response = await fetch("/api/github/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUsername }),
      });

      const result = await response.json();
      if (result.success) {
        setIsFollowing(true);
        const newCount = (githubData?.followers ?? 0) + 1;
        setGithubData(prev => prev ? { ...prev, followers: newCount } : null);
        onFollowChange?.(githubUsername, true, newCount);
      }
    } catch (error) {
      console.error("[DeveloperCard] Failed to follow:", error);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleUnfollow = async () => {
    if (!githubUsername) return;

    setIsFollowLoading(true);
    try {
      const response = await fetch("/api/github/follow", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUsername }),
      });

      const result = await response.json();
      if (result.success) {
        setIsFollowing(false);
        const newCount = Math.max(0, (githubData?.followers ?? 0) - 1);
        setGithubData(prev => prev ? { ...prev, followers: newCount } : null);
        onFollowChange?.(githubUsername, false, newCount);
      }
    } catch (error) {
      console.error("[DeveloperCard] Failed to unfollow:", error);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const stats: { value: number; label: string; onClick: () => void }[] = [
    {
      value: githubData?.followers ?? 0,
      label: "followers",
      onClick: () => setFollowersModalOpen(true),
    },
    {
      value: githubData?.following ?? 0,
      label: "following",
      onClick: () => setFollowingModalOpen(true),
    },
    {
      value: githubData?.repos ?? 0,
      label: "repos",
      onClick: () => setReposModalOpen(true),
    },
    {
      value: teamsCount,
      label: teamsCount === 1 ? "org" : "orgs",
      onClick: () => setTeamsModalOpen(true),
    },
  ];

  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300 hover:border-border-emphasis cursor-pointer"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) {
          e.preventDefault();
          e.stopPropagation();
        } else {
          window.location.href = `/profile?developer=${username}&from=developers`;
        }
      }}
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
          <div className="flex items-center gap-2">
            <Badge tone="default" className="text-[11px] shrink-0">
              {level}
            </Badge>
            {!isOwnProfile && githubUsername && (
              <Button
                key={`follow-btn-${isFollowing}`}
                variant={isFollowing ? "secondary" : "primary"}
                className="h-7 px-2 text-[11px] font-semibold rounded-none whitespace-nowrap"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  isFollowing ? handleUnfollow() : handleFollow();
                }}
                disabled={isFollowLoading}
              >
                {isFollowLoading ? (
                  <Octicon name="sync" className="h-3 w-3 shrink-0 animate-spin" />
                ) : isFollowing ? (
                  <>
                    <Octicon name="check" className="h-3 w-3 shrink-0" />
                    Following
                  </>
                ) : (
                  <>
                    <Octicon name="plus" className="h-3 w-3 shrink-0" />
                    Follow
                  </>
                )}
              </Button>
            )}
          </div>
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

        <div className="mt-auto border-t border-border/50 pt-4">
          <div className="grid grid-cols-4 gap-2 justify-items-center">
            {isLoading ? (
              // Skeleton loading state
              stats.map((_, i) => (
                <div key={i} className="flex min-w-0 flex-col gap-1 text-center">
                  <div className="h-5 w-8 bg-border-muted rounded animate-pulse mx-auto" />
                  <div className="h-3 w-10 bg-border-muted rounded animate-pulse mx-auto" />
                </div>
              ))
            ) : (
              // Actual stats
              stats.map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.nativeEvent.stopImmediatePropagation();
                    stat.onClick();
                  }}
                  onMouseEnter={(e) => e.stopPropagation()}
                  onMouseLeave={(e) => e.stopPropagation()}
                  className="group/stat flex min-w-0 flex-col gap-1 text-center cursor-pointer"
                >
                  <span className="text-sm font-semibold text-fg tabular-nums transition-colors duration-200 group-hover/stat:text-accent">
                    {stat.value.toLocaleString("en-US")}
                  </span>
                  <span className="text-[11px] text-fg-subtle transition-colors duration-200 group-hover/stat:text-accent">{stat.label}</span>
                </button>
              ))
            )}
          </div>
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
      />
      <UserStatsModal
        isOpen={teamsModalOpen}
        onClose={() => setTeamsModalOpen(false)}
        title="Organizations"
        type="organizations"
        userId={userId}
        username={username}
      />
    </div>
  );
}
