"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TeamDetail, TeamMember } from "@/lib/teams";
import {
  TEAM_LEVEL_ORDER,
  TEAM_LEVEL_THRESHOLDS,
  TEAM_LEVEL_TONES,
  type TeamLevelProgress,
} from "@/lib/levels";

interface TeamSidebarProps {
  team: TeamDetail;
  levelInfo: TeamLevelProgress;
  leadsAndMaintainers: TeamMember[];
  relatedTeams: TeamDetail[];
  teamBackPath: string;
  onViewAllMembers: () => void;
}

export function TeamSidebar({
  team,
  levelInfo,
  leadsAndMaintainers,
  relatedTeams,
  teamBackPath,
  onViewAllMembers,
}: TeamSidebarProps) {
  return (
    <aside className="space-y-5">
      {/* Team XP & Seniority */}
      <div className="bg-panel rounded-none border border-border-muted p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-fg">Seniority & XP</h2>
          <Badge
            tone={TEAM_LEVEL_TONES[levelInfo.level]}
            className="text-[11px] shrink-0"
          >
            {levelInfo.level}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
            <span className="text-xl font-bold text-fg">
              {team.xp.toLocaleString("en-US")}{" "}
              <span className="text-xs font-medium text-fg-muted">XP</span>
            </span>
            <span className="font-mono text-[11px] text-fg-muted">
              {levelInfo.currentInTier.toLocaleString("en-US")} /{" "}
              {levelInfo.neededForTier.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full rounded-none bg-canvas-inset border border-border-muted overflow-hidden">
            <div
              className="h-full rounded-none bg-success-fg transition-all duration-500"
              style={{ width: `${levelInfo.percentage}%` }}
            />
          </div>
          <p className="text-[11px] text-fg-muted tabular-nums">
            {levelInfo.nextLevel
              ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP to ${levelInfo.nextLevel}`
              : "Senior tier"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {TEAM_LEVEL_ORDER.map((tier) => {
            const isCurrent = tier === levelInfo.level;
            const isReached = team.xp >= TEAM_LEVEL_THRESHOLDS[tier];
            return (
              <div
                key={tier}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-none border px-2.5 py-1.5 text-[11px]",
                  isCurrent
                    ? "border-accent/60 bg-accent/10 text-fg font-semibold"
                    : isReached
                      ? "border-border-muted bg-canvas-inset text-fg-muted"
                      : "border-border-muted bg-transparent text-fg-subtle"
                )}
              >
                <span>{tier}</span>
                <span className="font-mono text-[10px] tabular-nums">
                  {TEAM_LEVEL_THRESHOLDS[tier] === 0
                    ? "0"
                    : `${TEAM_LEVEL_THRESHOLDS[tier] / 1000}k`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Details */}
      <div className="bg-panel rounded-none border border-border-muted p-5 space-y-3.5">
        <h2 className="text-sm font-semibold text-fg">Team details</h2>

        <div className="p-2.5 rounded-none border border-border-muted bg-canvas-inset">
          <p className="text-[11px] uppercase tracking-wider text-fg-subtle mb-0.5">
            Team URL
          </p>
          <p className="text-xs text-fg-muted truncate">
            gitflow.dev/teams/{team.slug}
          </p>
        </div>

        <dl className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Seniority</dt>
            <dd className="text-fg font-medium text-right">{levelInfo.level}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Team XP</dt>
            <dd className="text-fg font-medium font-mono tabular-nums text-right">
              {team.xp.toLocaleString("en-US")} XP
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Location</dt>
            <dd className="text-fg font-medium text-right">{team.location}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Founded</dt>
            <dd className="text-fg font-medium text-right">{team.createdAt}</dd>
          </div>
          {team.website && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-fg-muted">Website</dt>
              <dd className="text-right truncate max-w-[180px]">
                <a
                  href={team.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {team.website.replace(/^https?:\/\//, "")}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Leads & Maintainers */}
      <div className="bg-panel rounded-none border border-border-muted p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fg">Leads & Maintainers</h2>
          <button
            type="button"
            onClick={onViewAllMembers}
            className="text-xs text-accent hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>

        <div className="space-y-3">
          {leadsAndMaintainers.map((member) => (
            <Link
              key={member.id}
              href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
              className="flex items-center gap-3 group"
            >
              <img
                src={member.avatar}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full border border-border-muted object-cover shrink-0 bg-canvas-inset"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                  {member.name}
                </p>
                <p className="text-xs text-fg-muted truncate">
                  @{member.username} · {member.role}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* More Teams */}
      <div className="bg-panel rounded-none border border-border-muted p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fg">More teams</h2>
          <Link href="/teams" className="text-xs text-accent hover:underline">
            Explore
          </Link>
        </div>

        <div className="space-y-3">
          {relatedTeams.map((other) => (
            <Link
              key={other.id}
              href={`/teams/${other.id}`}
              className="flex items-center gap-3 group"
            >
              <img
                src={other.avatar}
                alt={other.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-none border border-border-muted object-cover shrink-0 bg-canvas-inset"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                  {other.name}
                </p>
                <p className="text-xs text-fg-muted tabular-nums truncate">
                  {other.members.toLocaleString("en-US")} members ·{" "}
                  {other.projects.toLocaleString("en-US")} projects
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
