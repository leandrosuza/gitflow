"use client";

import { useEffect, useState } from "react";
import { DeveloperCard } from "@/components/feed/developer-card";

interface Developer {
  id: string;
  name: string;
  username: string;
  avatar?: string | null;
  bio?: string | null;
  location?: string | null;
  skills: string[];
  xp: number;
  isOwnProfile: boolean;
  githubUsername?: string | null;
}

interface DevelopersClientProps {
  developers: Developer[];
  currentUserId?: string;
}

export function DevelopersClient({ developers, currentUserId }: DevelopersClientProps) {
  const [githubDataMap, setGithubDataMap] = useState<Record<string, { followers: number; following: number; repos: number }>>({});
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [orgsMap, setOrgsMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGitHubData = async () => {
      const githubUsernames = developers
        .map(d => d.githubUsername)
        .filter((username): username is string => username !== null && username !== undefined);

      console.log("[DevelopersClient] Fetching GitHub data for:", githubUsernames);

      if (githubUsernames.length === 0) {
        console.log("[DevelopersClient] No GitHub usernames, skipping fetch");
        setIsLoading(false);
        return;
      }

      try {
        // Fetch all GitHub data in batch
        console.log("[DevelopersClient] Fetching batch GitHub data...");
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
          fetch("/api/github/orgs/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usernames: githubUsernames }),
          }),
        ]);

        const githubData = await githubRes.json();
        const followingData = await followingRes.json();
        const orgsData = await orgsRes.json();

        console.log("[DevelopersClient] GitHub data received:", githubData);
        console.log("[DevelopersClient] Following data received:", followingData);
        console.log("[DevelopersClient] Orgs data received:", orgsData);

        setGithubDataMap(githubData);
        setFollowingMap(followingData);
        setOrgsMap(orgsData);
      } catch (error) {
        console.error("[DevelopersClient] Failed to fetch batch GitHub data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGitHubData();
  }, [developers]);

  const handleFollowChange = (username: string, isFollowing: boolean, newGithubData: { followers: number; following: number; repos: number }) => {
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
          bio={developer.bio ?? undefined}
          location={developer.location ?? undefined}
          languages={developer.skills}
          xp={developer.xp}
          isOwnProfile={developer.isOwnProfile}
          userId={developer.id}
          githubRepos={[]}
          githubUsername={developer.githubUsername ?? undefined}
          initialFollowingStatus={developer.githubUsername ? followingMap[developer.githubUsername] ?? false : false}
          initialGithubData={developer.githubUsername ? githubDataMap[developer.githubUsername] : undefined}
          initialOrgsCount={developer.githubUsername ? orgsMap[developer.githubUsername] ?? 0 : 0}
          onFollowChange={handleFollowChange}
        />
      ))}
    </div>
  );
}
