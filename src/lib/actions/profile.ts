"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { followUser, unfollowUser, isFollowing, createProjectFromGitHubRepo, getProjectByGithubRepoId, getUserByUsername } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { syncGitHubFollowCounts, syncPublicGitHubData } from "@/lib/github-api";

export async function toggleFollow(followingUsername: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) return { error: "Not authenticated" };

  const targetUser = await getUserByUsername(followingUsername);
  if (!targetUser) return { error: "User not found" };

  const isAlreadyFollowing = await isFollowing(currentUser.id, targetUser.id);

  if (isAlreadyFollowing) {
    await unfollowUser(currentUser.id, targetUser.id, targetUser.githubUsername ?? undefined);
  } else {
    await followUser(currentUser.id, targetUser.id, targetUser.githubUsername ?? undefined);
  }

  // Sync GitHub follow counts for current user
  await syncGitHubFollowCounts(currentUser.id);

  // Sync public GitHub data for target user (followers count)
  if (targetUser.githubUsername) {
    await syncPublicGitHubData(targetUser.githubUsername, targetUser.id);
  }

  // Revalidate paths to force refresh
  revalidatePath(`/profile?developer=${followingUsername}`);
  revalidatePath(`/profile`);
  revalidatePath(`/developers`);

  return { success: true, isFollowing: !isAlreadyFollowing };
}

export async function publishGitHubRepo(githubRepoId: number, repoData: {
  name: string;
  description: string;
  language: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
}) {
  const currentUser = await getCurrentUser();
  if (!currentUser) return { error: "Not authenticated" };

  // Check if already published
  const existing = await getProjectByGithubRepoId(githubRepoId);
  if (existing) {
    return { error: "Repository already published" };
  }

  // Create project
  await createProjectFromGitHubRepo({
    ownerId: currentUser.id,
    githubRepoId,
    name: repoData.name,
    description: repoData.description || "",
    language: repoData.language || "Other",
    repoUrl: repoData.html_url,
    stars: repoData.stargazers_count,
    forks: repoData.forks_count,
  });

  revalidatePath("/profile");
  return { success: true };
}
