"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/filter-bar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Octicon } from "@/components/ui/octicon";
import { safeMediaUrl } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  githubFollowers?: number;
  level?: string;
  xp?: number;
}

interface Repo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
}

export interface TeamSummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string | null;
  location: string | null;
  xp: number;
  role: string;
  membersCount: number;
}

type StatsItem = User | Repo | TeamSummary;

interface UserStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: "followers" | "following" | "repos" | "teams" | "organizations";
  userId?: string;
  username?: string;
  initialData?: StatsItem[];
}

function getRoleTone(role: string): "accent" | "attention" | "default" {
  if (role === "Owner") return "accent";
  if (role === "Admin") return "attention";
  return "default";
}

export function UserStatsModal({
  isOpen,
  onClose,
  title,
  type,
  userId,
  initialData = [],
}: UserStatsModalProps) {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<StatsItem[]>(initialData);

  useEffect(() => {
    if (!isOpen || !userId) return;

    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setData([]);
      try {
        const endpoint =
          type === "organizations" ? "teams" : type;
        const response = await fetch(
          `/api/user/${userId}/${endpoint}?limit=50`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );
        if (!cancelled && response.ok) {
          const result = (await response.json()) as StatsItem[];
          setData(Array.isArray(result) ? result : []);
        } else if (!cancelled) {
          setData([]);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        console.error(`Failed to fetch ${type}:`, error);
        if (!cancelled) setData([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isOpen, type, userId]);

  const filteredData = data.filter((item) => {
    if (!search.trim()) return true;
    const searchLower = search.toLowerCase();
    if (type === "teams" || type === "organizations") {
      const team = item as TeamSummary;
      return (
        team.name.toLowerCase().includes(searchLower) ||
        team.slug.toLowerCase().includes(searchLower) ||
        team.description.toLowerCase().includes(searchLower) ||
        team.role.toLowerCase().includes(searchLower)
      );
    }
    if ("username" in item) {
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.username.toLowerCase().includes(searchLower)
      );
    }
    if ("full_name" in item) {
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.full_name.toLowerCase().includes(searchLower)
      );
    }
    return item.name.toLowerCase().includes(searchLower);
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
        <SearchInput
          placeholder={`Search ${type}...`}
          value={search}
          onChange={setSearch}
        />
        {loading ? (
          <div className="py-8 text-center text-fg-muted">Loading...</div>
        ) : filteredData.length === 0 ? (
          <div className="py-8 text-center text-fg-muted">
            No {type} found
          </div>
        ) : (
          <div className="space-y-3">
            {filteredData.map((item) => (
              <div
                key={type === "repos" ? (item as Repo).id : item.id}
                className="flex items-center gap-3 rounded-none border border-border-muted bg-panel-hover p-3 transition-colors hover:border-border-emphasis"
              >
                {type === "teams" || type === "organizations" ? (
                  (() => {
                    const team = item as TeamSummary;
                    const safeAvatar = safeMediaUrl(team.avatar);
                    return (
                      <>
                        <div className="relative h-10 w-10 shrink-0">
                          {safeAvatar ? (
                            <img
                              src={safeAvatar}
                              alt={team.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full rounded-none border border-border-muted object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-none border border-border-muted bg-panel text-fg-muted">
                              <Octicon name="organization" className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-fg">
                              {team.name}
                            </h3>
                            <Badge
                              tone={getRoleTone(team.role)}
                              className="shrink-0 text-[11px]"
                            >
                              {team.role}
                            </Badge>
                          </div>
                          {team.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                              {team.description}
                            </p>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-fg-subtle">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Octicon name="people" className="h-3.5 w-3.5" />
                              {team.membersCount}{" "}
                              {team.membersCount === 1 ? "member" : "members"}
                            </span>
                            {team.location && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <Octicon name="location" className="h-3.5 w-3.5" />
                                {team.location}
                              </span>
                            )}
                            <span className="tabular-nums">
                              {team.xp.toLocaleString("en-US")} XP
                            </span>
                          </div>
                        </div>
                        <Link
                          href={`/organizations/${encodeURIComponent(team.slug || team.id)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0"
                        >
                          <Button variant="secondary" size="sm">
                            View
                          </Button>
                        </Link>
                      </>
                    );
                  })()
                ) : type === "repos" ? (
                  <>
                    <Octicon
                      name="repo"
                      className="h-5 w-5 shrink-0 text-fg-muted"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-fg">
                        {(item as Repo).name}
                      </h3>
                      <p className="truncate text-xs text-fg-muted">
                        {(item as Repo).description}
                      </p>
                      <div className="mt-1 flex items-center gap-4 text-xs text-fg-muted">
                        <span className="flex items-center gap-1">
                          <Octicon name="star" className="h-3.5 w-3.5" />
                          {(item as Repo).stargazers_count}
                        </span>
                        <span className="flex items-center gap-1">
                          <Octicon name="repoForked" className="h-3.5 w-3.5" />
                          {(item as Repo).forks_count}
                        </span>
                        {(item as Repo).language && (
                          <Badge tone="accent" className="text-xs">
                            {(item as Repo).language}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Link
                      href={`/projects/${encodeURIComponent((item as Repo).name)}?owner=${encodeURIComponent((item as Repo).full_name.split("/")[0])}`}
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0"
                    >
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                    </Link>
                  </>
                ) : (
                  (() => {
                    const person = item as User;
                    const safeAvatar = safeMediaUrl(person.avatar);
                    return (
                      <>
                        <div className="relative h-10 w-10 shrink-0">
                          {safeAvatar ? (
                            <img
                              src={safeAvatar}
                              alt={person.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full rounded-full border border-border-muted object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-full border border-border-muted bg-panel">
                              <span className="text-sm font-bold text-fg">
                                {person.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-fg">
                            {person.name}
                          </h3>
                          <p className="truncate text-xs text-fg-muted">
                            @{person.username}
                          </p>
                          {person.bio && (
                            <p className="mt-1 line-clamp-1 text-xs text-fg-subtle">
                              {person.bio}
                            </p>
                          )}
                          <div className="mt-1 flex items-center gap-3 text-xs text-fg-muted">
                            {person.githubFollowers !== undefined && (
                              <span>{person.githubFollowers} followers</span>
                            )}
                            {person.level && (
                              <Badge tone="default" className="text-xs">
                                {person.level}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Link
                          href={`/profile?developer=${encodeURIComponent(person.username)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0"
                        >
                          <Button variant="secondary" size="sm">
                            View
                          </Button>
                        </Link>
                      </>
                    );
                  })()
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
