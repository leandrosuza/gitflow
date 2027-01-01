import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import FeedPageClient from "./page-client";

async function FeedContent() {
  const currentUser = await getCurrentUser();

  const userProfile = currentUser
    ? {
        id: currentUser.id,
        name: currentUser.name || "",
        username: currentUser.username || "",
        avatar: currentUser.avatar || undefined,
        headline: currentUser.bio || undefined,
        followers: currentUser.followersCount || 0,
        connections: currentUser.githubFollowing || 0,
        xp: currentUser.xp || 0,
        repositories: currentUser.githubPublicRepos || 0,
      }
    : undefined;

  return <FeedPageClient currentUser={userProfile} />;
}

export default async function FeedPage() {
  return (
    <Suspense fallback={<div className="border border-border bg-panel p-4">Loading feed...</div>}>
      <FeedContent />
    </Suspense>
  );
}
