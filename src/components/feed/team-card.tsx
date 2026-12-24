"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { CardCover } from "@/components/feed/card-cover";
import { getTeamLevelProgress, TEAM_LEVEL_TONES } from "@/lib/levels";
import { useState } from "react";
import Link from "next/link";

export interface TeamCardProps {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  members: number;
  projects: number;
  xp?: number;
  location?: string;
  website?: string;
  isMember?: boolean;
  onJoinToggle?: (e: React.MouseEvent) => void;
  className?: string;
}

export function TeamCard({
  id,
  name,
  slug,
  description,
  avatar,
  coverImage,
  members,
  projects,
  xp = 0,
  location,
  website,
  isMember: initialIsMember = false,
  onJoinToggle,
  className,
}: TeamCardProps) {
  const [isMember, setIsMember] = useState(initialIsMember);
  const levelInfo = getTeamLevelProgress(xp);

  const handleJoinToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onJoinToggle) {
      onJoinToggle(e);
    } else {
      setIsMember(!isMember);
    }
  };

  return (
    <Link
      href={`/teams/${id}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[380px]",
        className,
      )}
    >
      {/* Cover */}
      <CardCover
        image={coverImage}
        className="aspect-[16/7]"
        overlayClassName="bg-gradient-to-t from-panel/90 to-transparent"
      />

      <div className="relative flex flex-1 flex-col gap-3.5 p-4 sm:p-5 -mt-8">
        {/* Avatar + Level */}
        <div className="flex items-end justify-between gap-3">
          <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-none border-2 border-border/50 bg-panel overflow-hidden">
            {avatar ? (
              <img
                src={avatar}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-accent/20 to-accent/5">
                <span className="text-2xl font-bold text-accent">
                  {name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <Badge
            tone={TEAM_LEVEL_TONES[levelInfo.level]}
            className="text-[11px] shrink-0"
          >
            {levelInfo.level}
          </Badge>
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-fg truncate group-hover:text-accent transition-colors">
              {name}
            </h3>
            <Text variant="caption" className="block truncate text-fg-muted">
              @{slug}
            </Text>
          </div>

          {/* Description */}
          <Text variant="caption" className="line-clamp-2 leading-relaxed">
            {description}
          </Text>

          {/* Metadata: Location & Website */}
          {(location || website) && (
            <div className="space-y-1.5 min-w-0">
              {location && (
                <div className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
                  <Octicon name="location" className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
                  <span className="truncate">{location}</span>
                </div>
              )}
              {website && (
                <div className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
                  <Octicon name="link" className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.open(website, '_blank', 'noopener,noreferrer');
                    }}
                    className="text-accent hover:underline truncate text-left bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {website.replace(/^https?:\/\//, "")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Team XP Progress */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] tabular-nums">
            <span className="font-semibold uppercase tracking-wider text-fg-muted">
              XP: {xp.toLocaleString("en-US")}
            </span>
            <span className="font-mono text-fg-muted">
              {levelInfo.currentInTier.toLocaleString("en-US")} / {levelInfo.neededForTier.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full bg-border/50 rounded-none overflow-hidden">
            <div
              className="h-full rounded-none bg-success-fg transition-all duration-500"
              style={{ width: `${levelInfo.percentage}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 border-t border-border/50 pt-3.5 text-xs text-fg-muted">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon name="people" className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
              <span className="truncate">{members.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle">members</span>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon name="repo" className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
              <span className="truncate">{projects.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle">projects</span>
          </div>
        </div>

        {/* Action Button */}
        <Button
          variant={isMember ? "secondary" : "primary"}
          size="sm"
          onClick={handleJoinToggle}
          className="mt-auto w-full"
        >
          {isMember ? "Joined" : "Join Team"}
        </Button>
      </div>
    </Link>
  );
}
