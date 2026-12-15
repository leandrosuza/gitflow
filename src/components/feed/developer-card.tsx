"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { useState } from "react";

type Level = "Aprendiz" | "Junior" | "Pleno" | "Senior";

const LEVEL_THRESHOLDS: Record<Level, number> = {
  Aprendiz: 0,
  Junior: 1000,
  Pleno: 5000,
  Senior: 15000,
};

function getLevelFromXP(xp: number): Level {
  if (xp >= LEVEL_THRESHOLDS.Senior) return "Senior";
  if (xp >= LEVEL_THRESHOLDS.Pleno) return "Pleno";
  if (xp >= LEVEL_THRESHOLDS.Junior) return "Junior";
  return "Aprendiz";
}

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
  followers: number;
  following: number;
  repositories: number;
  languages: string[];
  xp: number;
  isFollowing?: boolean;
  className?: string;
}

export function DeveloperCard({
  id,
  name,
  username,
  avatar,
  bio,
  location,
  followers,
  following,
  repositories,
  languages,
  xp,
  isFollowing: initialIsFollowing = false,
  className,
}: DeveloperCardProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const level = getLevelFromXP(xp);
  const xpProgress = getXPProgress(xp);

  const handleFollowToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFollowing(!isFollowing);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[360px]",
        className,
      )}
    >
      {/* Header with avatar */}
      <div className="relative flex items-center gap-4 p-6 border-b border-border/50">
        <div className="relative h-16 w-16 shrink-0">
          {avatar ? (
            <img
              src={avatar}
              alt={name}
              className="h-full w-full rounded-full object-cover border-2 border-border/50"
            />
          ) : (
            <div className="h-full w-full rounded-full bg-panel border-2 border-border/50 flex items-center justify-center">
              <span className="text-2xl font-bold text-fg">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-fg truncate">
            {name}
          </h3>
          <Text variant="caption" className="text-fg-muted">
            @{username}
          </Text>
          <Badge tone="default" className="mt-2 text-xs">
            {level}
          </Badge>
        </div>
        <Button
          variant={isFollowing ? "secondary" : "primary"}
          size="sm"
          onClick={handleFollowToggle}
          className="shrink-0"
        >
          {isFollowing ? "Following" : "Follow"}
        </Button>
      </div>

      <div className="relative flex flex-1 flex-col p-6">
        {/* Bio */}
        {bio && (
          <Text variant="caption" className="line-clamp-2 leading-relaxed mb-4">
            {bio}
          </Text>
        )}

        {/* Location */}
        {location && (
          <div className="flex items-center gap-2 mb-4 text-xs text-fg-muted">
            <Octicon name="repo" className="h-4 w-4" />
            {location}
          </div>
        )}

        {/* Languages */}
        {languages.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {languages.slice(0, 3).map((lang) => (
              <Badge key={lang} tone="default" className="text-xs">
                {lang}
              </Badge>
            ))}
            {languages.length > 3 && (
              <Badge tone="default" className="text-xs">
                +{languages.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* XP Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              XP: {xp.toLocaleString("en-US")}
            </span>
            <span className="text-xs text-fg-muted">
              {xpProgress.current.toLocaleString("en-US")} / {xpProgress.max.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full bg-border/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-success-fg transition-all duration-500"
              style={{ width: `${xpProgress.percentage}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-auto flex items-center gap-6 text-xs text-fg-muted">
          <span className="flex items-center gap-2">
            <Octicon name="star" className="h-4 w-4 text-fg-muted" />
            <span className="font-semibold text-fg">{followers.toLocaleString("en-US")}</span>
            <span>followers</span>
          </span>
          <span className="flex items-center gap-2">
            <Octicon name="heart" className="h-4 w-4 text-fg-muted" />
            <span className="font-semibold text-fg">{following.toLocaleString("en-US")}</span>
            <span>following</span>
          </span>
          <span className="flex items-center gap-2">
            <Octicon name="repo" className="h-4 w-4 text-fg-muted" />
            <span className="font-semibold text-fg">{repositories.toLocaleString("en-US")}</span>
            <span>repos</span>
          </span>
        </div>
      </div>
    </div>
  );
}
