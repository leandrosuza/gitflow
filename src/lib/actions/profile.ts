"use server";

import { revalidatePath } from "next/cache";
import { createProjectFromGitHubRepo, getProjectByGithubRepoId } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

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
