"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn, safeExternalUrl } from "@/lib/utils";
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
  const safeWebsite = safeExternalUrl(team.website);

  return (
    <aside className="space-y-5">
      <div className="space-y-4 rounded-none border border-border-muted bg-panel p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-fg">Seniority & XP</h2>
          <Badge
            tone={TEAM_LEVEL_TONES[levelInfo.level]}
            className="shrink-0 text-[11px]"
          >
            {levelInfo.level}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
            <span className="text-xl font-bold text-fg">
              {(team.xp || 0).toLocaleString("en-US")}{" "}
              <span className="text-xs font-medium text-fg-muted">XP</span>
            </span>
            <span className="font-mono text-[11px] text-fg-muted">
              {levelInfo.currentInTier.toLocaleString("en-US")} /{" "}
              {levelInfo.neededForTier.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-none border border-border-muted bg-canvas-inset">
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
            const isReached = (team.xp || 0) >= TEAM_LEVEL_THRESHOLDS[tier];

            return (
              <div
                key={tier}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-none border px-2.5 py-1.5 text-[11px]",
                  isCurrent
                    ? "border-accent/60 bg-accent/10 font-semibold text-fg"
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

      <div className="space-y-3.5 rounded-none border border-border-muted bg-panel p-5">
        <h2 className="text-sm font-semibold text-fg">Organization details</h2>

        <div className="rounded-none border border-border-muted bg-canvas-inset p-2.5">
          <p className="mb-0.5 text-[11px] uppercase tracking-wider text-fg-subtle">
            Organization URL
          </p>
          <p className="truncate text-xs text-fg-muted">
            gitflow.dev/organizations/{team.slug || 'unknown'}
          </p>
        </div>

        <dl className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Seniority</dt>
            <dd className="text-right font-medium text-fg">{levelInfo.level}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Organization XP</dt>
            <dd className="text-right font-mono font-medium text-fg tabular-nums">
              {(team.xp || 0).toLocaleString("en-US")} XP
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Location</dt>
            <dd className="text-right font-medium text-fg">{team.location || "Remote"}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Founded</dt>
            <dd className="text-right font-medium text-fg">{team.createdAt || "N/A"}</dd>
          </div>
          {safeWebsite && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-fg-muted">Website</dt>
              <dd className="max-w-[180px] truncate text-right">
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {safeWebsite.replace(/^https?:\/\//, "")}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="space-y-3.5 rounded-none border border-border-muted bg-panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fg">Leads & Maintainers</h2>
          <button
            type="button"
            onClick={onViewAllMembers}
            className="cursor-pointer text-xs text-accent hover:underline"
          >
            View all
          </button>
        </div>

        <div className="space-y-3">
          {leadsAndMaintainers.map((member) => (
            <Link
              key={member.id}
              href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
              className="group flex items-center gap-3"
            >
              <img
                src={member.avatar}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-full border border-border-muted bg-canvas-inset object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent">
                  {member.name}
                </p>
                <p className="truncate text-xs text-fg-muted">
                  @{member.username} · {member.role}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-3.5 rounded-none border border-border-muted bg-panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fg">More organizations</h2>
          <Link
            href="/organizations"
            className="text-xs text-accent hover:underline"
          >
            Explore
          </Link>
        </div>

        <div className="space-y-3">
          {relatedTeams.map((other) => (
            <Link
              key={other.id}
              href={`/organizations/${encodeURIComponent(other.slug || other.id)}`}
              className="group flex items-center gap-3"
            >
              <img
                src={other.avatar}
                alt={other.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-none border border-border-muted bg-canvas-inset object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent">
                  {other.name}
                </p>
                <p className="truncate text-xs text-fg-muted tabular-nums">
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
