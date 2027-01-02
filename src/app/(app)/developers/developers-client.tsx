"use client";

import { useEffect, useState } from "react";
import { DeveloperCard } from "@/components/feed/developer-card";

interface Developer {
  id: string;
  name: string;
  username: string;
  avatar?: string | null;
  location?: string | null;
  skills: string[];
  xp: number;
  isOwnProfile: boolean;
  githubUsername?: string | null;
  organizationsCount?: number;
}

interface DevelopersClientProps {
  developers: Developer[];
  currentUserId?: string;
}

export function DevelopersClient({ developers, currentUserId }: DevelopersClientProps) {
  const [githubDataMap, setGithubDataMap] = useState<Record<string, { followers: number; following: number; repos: number; bio: string | null }>>({});
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [orgsMap, setOrgsMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGitHubData = async () => {
      const githubUsernames = developers
        .map(d => d.githubUsername)
        .filter((username): username is string => username !== null && username !== undefined);

      if (githubUsernames.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch all data in parallel - GitHub batch, following batch, and organizations batch
        const [githubRes, followingRes, orgsRes] = await Promise.all([
          fetch("/api/github/users/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usernames: githubUsernames }),
          }),
          fetch("/api/github/following/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usernames: githubUsernames }),
          }),
          fetch("/api/user/organizations/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userIds: developers.map(d => d.id) }),
          }),
        ]);

        const githubData = await githubRes.json();
        const followingData = await followingRes.json();
        const orgsMapResult = await orgsRes.json();

        // Set all data at once to prevent cascading renders
        setGithubDataMap(githubData);
        setFollowingMap(followingData);
        setOrgsMap(orgsMapResult);
      } catch (error) {
        console.error("[DevelopersClient] Failed to fetch batch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGitHubData();
  }, [developers]);

  const handleFollowChange = (username: string, isFollowing: boolean, newGithubData: { followers: number; following: number; repos: number; bio: string | null }) => {
    setFollowingMap(prev => ({ ...prev, [username]: isFollowing }));
    setGithubDataMap(prev => {
      if (!prev[username]) return prev;
      return {
        ...prev,
        [username]: newGithubData,
      };
    });
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {developers.map((developer) => (
        <DeveloperCard
          key={developer.id}
          id={developer.id}
          name={developer.name}
          username={developer.username}
          avatar={developer.avatar ?? undefined}
          bio={developer.githubUsername ? githubDataMap[developer.githubUsername]?.bio : undefined}
          location={developer.location ?? undefined}
          languages={developer.skills}
          xp={developer.xp}
          isOwnProfile={developer.isOwnProfile}
          userId={developer.id}
          githubRepos={[]}
          githubUsername={developer.githubUsername ?? undefined}
          initialFollowingStatus={developer.githubUsername ? followingMap[developer.githubUsername] ?? false : false}
          initialGithubData={developer.githubUsername ? githubDataMap[developer.githubUsername] : undefined}
          organizationsCount={orgsMap[developer.id] ?? 0}
          isLoadingStats={isLoading}
          onFollowChange={handleFollowChange}
        />
      ))}
    </div>
  );
}
