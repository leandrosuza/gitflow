"use client";

import { useState } from "react";
import Link from "next/link";
import { cn, safeExternalUrl, safeMediaUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { CardCover } from "@/components/feed/card-cover";
import { getTeamLevelProgress, TEAM_LEVEL_TONES } from "@/lib/levels";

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
  topics?: string[];
  isMember?: boolean;
  isAdmin?: boolean;
  isGithubAdmin?: boolean;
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
  topics = [],
  isMember: initialIsMember = false,
  isAdmin = false,
  isGithubAdmin = false,
  onJoinToggle,
  className,
}: TeamCardProps) {
  const [localIsMember, setLocalIsMember] = useState(initialIsMember);
  const isMember = onJoinToggle ? initialIsMember : localIsMember;
  const levelInfo = getTeamLevelProgress(xp);
  const safeWebsite = safeExternalUrl(website);
  const safeAvatar = safeMediaUrl(avatar);

  const shouldHideJoinButton = isAdmin || isGithubAdmin;

  const handleJoinToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onJoinToggle) {
      onJoinToggle(e);
    } else {
      setLocalIsMember((prev) => !prev);
    }
  };

  return (
    <div
      className={cn(
        "group relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        className
      )}
    >
      <Link
        href={`/organizations/${encodeURIComponent(slug || id)}`}
        aria-label={name}
        className="absolute inset-0 z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      />

      <CardCover
        image={coverImage}
        className="pointer-events-none aspect-[16/7]"
        overlayClassName="bg-gradient-to-t from-panel/90 to-transparent"
      />

      <div className="pointer-events-none relative -mt-8 flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-none border-2 border-border/50 bg-panel sm:h-16 sm:w-16">
            {safeAvatar ? (
              <div
                aria-hidden
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${safeAvatar})` }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/20 to-accent/5">
                <span className="text-2xl font-bold text-accent">
                  {name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {isAdmin && (
              <Badge tone="accent" className="text-[11px]">
                Admin
              </Badge>
            )}
            <Badge
              tone={TEAM_LEVEL_TONES[levelInfo.level]}
              className="text-[11px]"
            >
              {levelInfo.level}
            </Badge>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold uppercase tracking-wider text-fg transition-colors group-hover:text-accent">
              {name}
            </h3>
            <Text variant="caption" className="block truncate text-fg-muted">
              @{slug}
            </Text>
          </div>

          <Text variant="caption" className="line-clamp-2 leading-relaxed">
            {description}
          </Text>

          {topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {topics.slice(0, 3).map((topic) => (
                <Badge
                  key={topic}
                  className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]"
                >
                  {topic}
                </Badge>
              ))}
              {topics.length > 3 && (
                <Badge className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]">
                  +{topics.length - 3}
                </Badge>
              )}
            </div>
          )}

          {(location || safeWebsite) && (
            <div className="min-w-0 space-y-1.5">
              {location && (
                <div className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
                  <Octicon
                    name="location"
                    className="h-3.5 w-3.5 shrink-0 text-fg-subtle"
                  />
                  <span className="truncate">{location}</span>
                </div>
              )}
              {safeWebsite && (
                <div className="pointer-events-auto relative z-10 flex min-w-0 items-center gap-2 text-xs text-fg-muted">
                  <Octicon
                    name="link"
                    className="h-3.5 w-3.5 shrink-0 text-fg-subtle"
                  />
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-accent hover:underline"
                  >
                    {safeWebsite.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] tabular-nums">
            <span className="font-semibold uppercase tracking-wider text-fg-muted">
              XP: {xp.toLocaleString("en-US")}
            </span>
            <span className="font-mono text-fg-muted">
              {levelInfo.currentInTier.toLocaleString("en-US")} /{" "}
              {levelInfo.neededForTier.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-none bg-border/50">
            <div
              className="h-full rounded-none bg-success-fg transition-all duration-500"
              style={{ width: `${levelInfo.percentage}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-border/50 pt-3.5 text-xs text-fg-muted">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon
                name="people"
                className="h-3.5 w-3.5 shrink-0 text-fg-muted"
              />
              <span className="truncate">{members.toLocaleString("en-US")}</span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle">members</span>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-semibold text-fg tabular-nums">
              <Octicon
                name="repo"
                className="h-3.5 w-3.5 shrink-0 text-fg-muted"
              />
              <span className="truncate">
                {projects.toLocaleString("en-US")}
              </span>
            </span>
            <span className="truncate text-[11px] text-fg-subtle">projects</span>
          </div>
        </div>

        {!shouldHideJoinButton && (
          <Button
            variant={isMember ? "secondary" : "primary"}
            size="sm"
            onClick={handleJoinToggle}
            className="pointer-events-auto relative z-10 mt-auto w-full"
          >
            {isMember ? "Leave Organization" : "Join Organization"}
          </Button>
        )}
      </div>
    </div>
  );
}
