"use server";

import { revalidatePath } from "next/cache";
import { followUser, unfollowUser, isFollowing, getUserByUsername, createProjectFromGitHubRepo, getProjectByGithubRepoId } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

export async function toggleFollow(followingUsername: string) {
  console.log("[toggleFollow] START - Target:", followingUsername);

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log("[toggleFollow] ERROR: Not authenticated");
    return { error: "Not authenticated" };
  }

  console.log("[toggleFollow] Current user:", currentUser.username, "ID:", currentUser.id);

  const targetUser = await getUserByUsername(followingUsername);
  if (!targetUser) {
    console.log("[toggleFollow] ERROR: User not found:", followingUsername);
    return { error: "User not found" };
  }

  console.log("[toggleFollow] Target user:", targetUser.username, "ID:", targetUser.id, "GitHub:", targetUser.githubUsername);

  const isAlreadyFollowing = await isFollowing(currentUser.id, targetUser.id);
  console.log("[toggleFollow] Current follow status:", isAlreadyFollowing);

  if (isAlreadyFollowing) {
    console.log("[toggleFollow] UNFOLLOWING...");
    await unfollowUser(currentUser.id, targetUser.id, targetUser.githubUsername ?? undefined);
  } else {
    console.log("[toggleFollow] FOLLOWING...");
    await followUser(currentUser.id, targetUser.id, targetUser.githubUsername ?? undefined);
  }

  // Revalidate paths to force refresh
  console.log("[toggleFollow] Revalidating paths...");
  revalidatePath(`/profile?developer=${followingUsername}`);
  revalidatePath(`/profile`);
  revalidatePath(`/developers`);

  console.log("[toggleFollow] DONE - New follow status:", !isAlreadyFollowing);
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
