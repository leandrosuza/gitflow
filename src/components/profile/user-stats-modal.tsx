"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/filter-bar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Octicon } from "@/components/ui/octicon";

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

interface UserStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: "followers" | "following" | "repos";
  userId?: string;
  username?: string;
  initialData?: User[] | Repo[];
}

export function UserStatsModal({
  isOpen,
  onClose,
  title,
  type,
  userId,
  username,
  initialData = [],
}: UserStatsModalProps) {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<User[] | Repo[]>(initialData);

  useEffect(() => {
    if (isOpen && userId) {
      fetchData();
    }
  }, [isOpen, type, userId]);

  const fetchData = async () => {
    if (!userId) return;
    setLoading(true);
    setData([]); // Clear data before fetching
    try {
      const endpoint = type === "followers" ? "followers" : type === "following" ? "following" : "repos";
      const response = await fetch(`/api/user/${userId}/${endpoint}?limit=50`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        setData([]); // Empty array if error
      }
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = data.filter((item) => {
    if (!search.trim()) return true;
    const searchLower = search.toLowerCase();
    if ("username" in item) {
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.username.toLowerCase().includes(searchLower)
      );
    } else {
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.full_name.toLowerCase().includes(searchLower)
      );
    }
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <SearchInput
          placeholder={`Search ${type}...`}
          value={search}
          onChange={setSearch}
        />
        {loading ? (
          <div className="text-center py-8 text-fg-muted">Loading...</div>
        ) : filteredData.length === 0 ? (
          <div className="text-center py-8 text-fg-muted">
            No {type} found
          </div>
        ) : (
          <div className="space-y-3">
            {filteredData.map((item) => (
              <div
                key={type === "repos" ? (item as Repo).id : (item as User).id}
                className="flex items-center gap-3 p-3 bg-panel-hover border border-border-muted rounded-none hover:border-border-emphasis transition-colors"
              >
                {type === "repos" ? (
                  <>
                    <Octicon name="repo" className="h-5 w-5 text-fg-muted shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-fg truncate">
                        {(item as Repo).name}
                      </h3>
                      <p className="text-xs text-fg-muted truncate">
                        {(item as Repo).description}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-fg-muted">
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
                      href={(item as Repo).html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0"
                    >
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="relative h-10 w-10 shrink-0">
                      {(item as User).avatar ? (
                        <img
                          src={(item as User).avatar}
                          alt={item.name}
                          className="h-full w-full rounded-full object-cover border border-border-muted"
                        />
                      ) : (
                        <div className="h-full w-full rounded-full bg-panel border border-border-muted flex items-center justify-center">
                          <span className="text-sm font-bold text-fg">
                            {item.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-fg truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-fg-muted truncate">@{(item as User).username}</p>
                      {(item as User).bio && (
                        <p className="text-xs text-fg-subtle line-clamp-1 mt-1">
                          {(item as User).bio}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1 text-xs text-fg-muted">
                        {(item as User).githubFollowers !== undefined && (
                          <span>{(item as User).githubFollowers} followers</span>
                        )}
                        {(item as User).level && (
                          <Badge tone="default" className="text-xs">
                            {(item as User).level}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Link
                      href={`/profile?developer=${(item as User).username}`}
                      className="shrink-0"
                    >
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
