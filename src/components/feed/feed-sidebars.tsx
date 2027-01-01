"use client";

import Link from "next/link";
import { FeedAvatar } from "@/components/feed/feed-avatar";
import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";
import { DEVELOPER_PROFILES, OWN_PROFILE } from "@/lib/developers";
import { getLevelProgress } from "@/lib/levels";
import { JOBS } from "@/lib/jobs";
import { TRENDING_NEWS, type FeedFilterValue } from "@/app/(app)/feed/feed-data";

type UserProfile = {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  headline?: string;
  xp?: number;
  repositories?: number;
};

export function FeedLeftRail({
  connectionsCount,
  savedCount,
  activeFilter,
  onSelectFilter,
  userProfile,
}: {
  connectionsCount: number;
  savedCount: number;
  activeFilter: FeedFilterValue;
  onSelectFilter: (filter: FeedFilterValue) => void;
  userProfile?: UserProfile;
}) {
  const profile = userProfile || OWN_PROFILE;
  const levelProgress = getLevelProgress(profile.xp || 0);

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      <section className="overflow-hidden border border-border bg-panel">
        <div
          aria-hidden="true"
          className="h-16 border-b border-border-muted bg-gradient-to-r from-accent-emphasis/30 via-panel-hover to-done-emphasis/25"
        />

        <div className="px-4 pb-4">
          <Link href="/profile" className="-mt-7 inline-block">
            <FeedAvatar
              name={profile.name}
              src={profile.avatar}
              size="lg"
              className="border-2 border-panel"
            />
          </Link>

          <Link
            href="/profile"
            className="mt-2.5 block text-sm font-semibold text-fg hover:text-accent hover:underline"
          >
            {profile.name}
          </Link>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">
            {profile.headline}
          </p>

          <div className="mt-3 border-t border-border-muted pt-3">
            <div className="flex items-center justify-between text-[11px] text-fg-muted tabular-nums">
              <span className="font-semibold text-fg">{levelProgress.level}</span>
              <span className="font-mono">{(profile.xp || 0).toLocaleString("en-US")} XP</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden bg-canvas-inset">
              <div
                className="h-full bg-success-fg transition-all duration-300"
                style={{ width: `${levelProgress.percentage}%` }}
              />
            </div>
          </div>

          <div className="mt-3 space-y-2 border-t border-border-muted pt-3 text-xs">
            <Link
              href="/developers"
              className="flex items-center justify-between text-fg-muted transition-colors hover:text-fg"
            >
              <span>Connections</span>
              <span className="font-mono font-semibold text-accent tabular-nums">
                {connectionsCount.toLocaleString("en-US")}
              </span>
            </Link>

            <Link
              href="/projects"
              className="flex items-center justify-between text-fg-muted transition-colors hover:text-fg"
            >
              <span>Repositories</span>
              <span className="font-mono font-semibold text-fg tabular-nums">
                {profile.repositories || 0}
              </span>
            </Link>

            <button
              type="button"
              onClick={() =>
                onSelectFilter(activeFilter === "saved" ? "all" : "saved")
              }
              className="flex w-full items-center justify-between text-fg-muted transition-colors hover:text-fg cursor-pointer"
            >
              <span>Saved posts</span>
              <span className="font-mono font-semibold text-fg tabular-nums">
                {savedCount}
              </span>
            </button>
          </div>
        </div>
      </section>

      <section className="border border-border bg-panel p-3">
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
          Workspace
        </p>
        <nav className="space-y-0.5">
          <button
            type="button"
            onClick={() => onSelectFilter("saved")}
            className={cn(
              "flex w-full items-center justify-between px-2 py-2 text-xs font-medium transition-colors cursor-pointer",
              activeFilter === "saved"
                ? "bg-accent-subtle text-accent"
                : "text-fg-muted hover:bg-panel-hover hover:text-fg"
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Octicon name="bookmark" className="h-3.5 w-3.5" />
              <span>Saved items</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">{savedCount}</span>
          </button>

          <Link
            href="/projects"
            className="flex items-center gap-2 px-2 py-2 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
          >
            <Octicon name="repo" className="h-3.5 w-3.5" />
            <span>Repositories</span>
          </Link>

          <Link
            href="/jobs"
            className="flex items-center gap-2 px-2 py-2 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
          >
            <Octicon name="briefcase" className="h-3.5 w-3.5" />
            <span>Job board</span>
          </Link>

          <Link
            href="/organizations"
            className="flex items-center gap-2 px-2 py-2 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
          >
            <Octicon name="organization" className="h-3.5 w-3.5" />
            <span>Organizations</span>
          </Link>

          <Link
            href="/marketplace"
            className="flex items-center gap-2 px-2 py-2 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
          >
            <Octicon name="package" className="h-3.5 w-3.5" />
            <span>Marketplace</span>
          </Link>
        </nav>
      </section>
    </aside>
  );
}

export function FeedRightRail({
  followedIds,
  activeTopic,
  onToggleFollow,
  onSelectTopic,
}: {
  followedIds: Set<string>;
  activeTopic: string | null;
  onToggleFollow: (authorId: string, authorName: string) => void;
  onSelectTopic: (topic: string) => void;
}) {
  const suggestedDevelopers = DEVELOPER_PROFILES.slice(0, 4);
  const featuredJobs = JOBS.slice(0, 2);

  return (
    <aside className="space-y-4 xl:sticky xl:top-20">
      <section className="border border-border bg-panel p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg">
            GitFlow News
          </h2>
          {activeTopic && (
            <button
              type="button"
              onClick={() => onSelectTopic(activeTopic)}
              className="text-[11px] font-semibold text-accent hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <ul className="mt-3 divide-y divide-border-muted">
          {TRENDING_NEWS.map((item) => {
            const selected = activeTopic?.toLowerCase() === item.topic.toLowerCase();
            return (
              <li key={item.id} className="py-2.5 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => onSelectTopic(item.topic)}
                  className="group w-full text-left cursor-pointer"
                >
                  <p
                    className={cn(
                      "text-xs font-semibold leading-snug transition-colors",
                      selected
                        ? "text-accent"
                        : "text-fg group-hover:text-accent"
                    )}
                  >
                    {item.title}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-fg-subtle tabular-nums">
                    <span>{item.timeAgo}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readers}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border border-border bg-panel p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg">
            Add to your feed
          </h2>
          <Link
            href="/developers"
            className="text-[11px] font-semibold text-accent hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-3 space-y-3.5">
          {suggestedDevelopers.map((dev) => {
            const following = followedIds.has(dev.id);
            return (
              <div key={dev.id} className="flex items-start gap-2.5">
                <Link href={`/profile/${dev.id}`} className="shrink-0">
                  <FeedAvatar name={dev.name} src={dev.avatar} size="sm" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/profile/${dev.id}`}
                    className="block truncate text-xs font-semibold text-fg hover:text-accent hover:underline"
                  >
                    {dev.name}
                  </Link>
                  <p className="line-clamp-2 text-[11px] leading-snug text-fg-muted">
                    {dev.headline}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(dev.id, dev.name)}
                    className={cn(
                      "mt-2 inline-flex h-7 items-center gap-1 border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                      following
                        ? "border-border-muted bg-canvas-inset text-fg-muted hover:text-fg"
                        : "border-border bg-panel-hover text-fg hover:border-accent hover:text-accent"
                    )}
                  >
                    <Octicon
                      name={following ? "check" : "plus"}
                      className="h-3 w-3"
                    />
                    <span>{following ? "Following" : "Follow"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border border-border bg-panel p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg">
            Recommended roles
          </h2>
          <Link
            href="/jobs"
            className="text-[11px] font-semibold text-accent hover:underline"
          >
            All jobs
          </Link>
        </div>

        <div className="mt-3 divide-y divide-border-muted">
          {featuredJobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="block py-2.5 first:pt-1 last:pb-0 transition-colors hover:text-accent"
            >
              <p className="text-xs font-semibold text-fg hover:text-accent">
                {job.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-fg-muted">
                <span>{job.company}</span>
                <span aria-hidden="true">·</span>
                <span>{job.workType}</span>
                <span aria-hidden="true">·</span>
                <span className="text-success-fg tabular-nums">
                  {job.salaryRange}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="px-2 text-[11px] leading-relaxed text-fg-subtle">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link href="/projects" className="hover:text-fg-muted">
            Projects
          </Link>
          <Link href="/jobs" className="hover:text-fg-muted">
            Jobs
          </Link>
          <Link href="/organizations" className="hover:text-fg-muted">
            Organizations
          </Link>
          <Link href="/marketplace" className="hover:text-fg-muted">
            Marketplace
          </Link>
          <Link href="/settings" className="hover:text-fg-muted">
            Settings
          </Link>
        </div>
        <p className="mt-1.5">GitFlow Developer Network</p>
      </footer>
    </aside>
  );
}
