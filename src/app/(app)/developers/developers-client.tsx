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
  teamsCount: number;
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
        // Fetch all GitHub data in batch
        const [githubRes, followingRes] = await Promise.all([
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
        ]);

        const githubData = await githubRes.json();
        const followingData = await followingRes.json();

        setGithubDataMap(githubData);
        setFollowingMap(followingData);
      } catch (error) {
        console.error("Failed to fetch batch GitHub data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGitHubData();
  }, [developers]);

  const handleFollowChange = (username: string, isFollowing: boolean, followerCount: number) => {
    setFollowingMap(prev => ({ ...prev, [username]: isFollowing }));
    setGithubDataMap(prev => {
      if (!prev[username]) return prev;
      return {
        ...prev,
        [username]: { ...prev[username], followers: followerCount },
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
          teamsCount={developer.teamsCount}
          languages={developer.skills}
          xp={developer.xp}
          isOwnProfile={developer.isOwnProfile}
          userId={developer.id}
          githubRepos={[]}
          githubUsername={developer.githubUsername ?? undefined}
          initialFollowingStatus={developer.githubUsername ? followingMap[developer.githubUsername] ?? false : false}
          initialFollowersCount={developer.githubUsername ? githubDataMap[developer.githubUsername]?.followers : undefined}
          onFollowChange={handleFollowChange}
        />
      ))}
    </div>
  );
}
