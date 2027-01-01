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

interface GitHubOrg {
  id: number;
  login: string;
  description: string | null;
  avatar_url: string | null;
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

type StatsItem = User | Repo | GitHubOrg;

interface UserStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: "followers" | "following" | "repos" | "organizations";
  userId?: string;
  username?: string;
}

export function UserStatsModal({
  isOpen,
  onClose,
  title,
  type,
  userId,
  username,
}: UserStatsModalProps) {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<StatsItem[]>([]);

  useEffect(() => {
    if (!isOpen || !username) return;

    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setData([]);
      try {
        let endpoint: string;
        let useUserApi = false;

        if (type === "organizations") {
          // Fetch GitHub organizations for the user
          endpoint = `/api/github/orgs/${username}`;
        } else {
          endpoint = type;
          useUserApi = true;
        }

        const url = useUserApi && userId 
          ? `/api/user/${userId}/${endpoint}?limit=50`
          : endpoint;

        const response = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!cancelled && response.ok) {
          const result = await response.json();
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
  }, [isOpen, type, userId, username]);

  const filteredData = data.filter((item) => {
    if (!search.trim()) return true;
    const searchLower = search.toLowerCase();
    if (type === "organizations") {
      const org = item as GitHubOrg;
      return (
        org.login.toLowerCase().includes(searchLower) ||
        (org.description && org.description.toLowerCase().includes(searchLower))
      );
    }
    if ("username" in item) {
      const user = item as User;
      return (
        user.name.toLowerCase().includes(searchLower) ||
        user.username.toLowerCase().includes(searchLower)
      );
    }
    if ("full_name" in item) {
      const repo = item as Repo;
      return (
        repo.name.toLowerCase().includes(searchLower) ||
        repo.full_name.toLowerCase().includes(searchLower)
      );
    }
    return false;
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
                {type === "organizations" ? (
                  (() => {
                    const org = item as GitHubOrg;
                    const safeAvatar = safeMediaUrl(org.avatar_url);
                    return (
                      <>
                        <div className="relative h-10 w-10 shrink-0">
                          {safeAvatar ? (
                            <img
                              src={safeAvatar}
                              alt={org.login}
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
                          <h3 className="truncate text-sm font-semibold text-fg">
                            {org.login}
                          </h3>
                          {org.description && (
                            <p className="truncate text-xs text-fg-muted">
                              {org.description}
                            </p>
                          )}
                        </div>
                      </>
                    );
                  })()
                ) : type === "repos" ? (
                  (() => {
                    const repo = item as Repo;
                    return (
                      <>
                        <Octicon
                          name="repo"
                          className="h-5 w-5 shrink-0 text-fg-muted"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-fg">
                            {repo.name}
                          </h3>
                          <p className="truncate text-xs text-fg-muted">
                            {repo.description}
                          </p>
                          <div className="mt-1 flex items-center gap-4 text-xs text-fg-muted">
                            <span className="flex items-center gap-1">
                              <Octicon name="star" className="h-3.5 w-3.5" />
                              {repo.stargazers_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <Octicon name="repoForked" className="h-3.5 w-3.5" />
                              {repo.forks_count}
                            </span>
                            {repo.language && (
                              <Badge tone="accent" className="text-xs">
                                {repo.language}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0"
                        >
                          <Button variant="secondary" size="sm">
                            View
                          </Button>
                        </a>
                      </>
                    );
                  })()
                ) : (
                  (() => {
                    const user = item as User;
                    const safeAvatar = safeMediaUrl(user.avatar);
                    return (
                      <>
                        <div className="relative h-10 w-10 shrink-0">
                          {safeAvatar ? (
                            <img
                              src={safeAvatar}
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full rounded-none border border-border-muted object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-none border border-border-muted bg-panel text-fg-muted">
                              <Octicon name="person" className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-fg">
                            {user.name}
                          </h3>
                          <p className="truncate text-xs text-fg-muted">
                            @{user.username}
                          </p>
                          {user.level && (
                            <Badge tone="accent" className="mt-1 text-xs">
                              {user.level}
                            </Badge>
                          )}
                        </div>
                        <Link
                          href={`/profile?developer=${user.username}`}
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
