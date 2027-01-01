import { notFound } from "next/navigation";
import { unstable_noStore } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import {
  getGitHubFileDetails,
  getGitHubOpenIssuesCount,
  getGitHubRepo,
  getGitHubRepoContents,
  getUserGitHubRepos,
  hasUserStarredRepo,
  isValidGitHubSegment,
  normalizeRepoPath,
  type GitHubFileDetails,
  type GitHubRepoContentItem,
} from "@/lib/github-api";
import RepoDetailPage from "./repo-detail-client";

export const instant = false;

interface RepoPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    owner?: string;
    path?: string;
  }>;
}

const README_PATTERN = /^readme(\.md|\.markdown|\.txt)?$/i;

export default async function RepoPage({
  params,
  searchParams,
}: RepoPageProps) {
  unstable_noStore();
  const { id } = await params;
  const { owner, path } = await searchParams;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    notFound();
  }

  const preferredOwner =
    owner?.trim() || currentUser.githubUsername || currentUser.username || "";

  let repoData: {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    language: string | null;
    html_url: string;
    stargazers_count: number;
    forks_count: number;
    open_issues_count: number;
    pushed_at: string;
    updated_at: string;
    created_at: string;
    visibility: string;
    private: boolean;
    topics: string[];
    homepage: string | null;
    owner?: { login: string; avatar_url: string };
  } | null = null;

  if (
    preferredOwner &&
    isValidGitHubSegment(preferredOwner) &&
    isValidGitHubSegment(id)
  ) {
    try {
      repoData = await getGitHubRepo(currentUser.id, preferredOwner, id);
    } catch (error) {
      console.error("Direct GitHub repo lookup failed:", error);
    }
  }

  // Fallback to authenticated user's repos if owner was omitted or lookup failed.
  if (!repoData) {
    try {
      const repos = await getUserGitHubRepos(currentUser.id, {
        per_page: 100,
        sort: "updated",
      });
      repoData =
        repos.find(
          (r) =>
            r.name === id ||
            (preferredOwner && r.full_name === `${preferredOwner}/${id}`),
        ) ?? null;
    } catch (error) {
      console.error("Failed to fetch repos fallback:", error);
    }
  }

  if (!repoData) {
    notFound();
  }

  const repoOwner = repoData.owner?.login || repoData.full_name.split("/")[0];
  const repoAvatarUrl =
    repoData.owner?.avatar_url || `https://github.com/${repoOwner}.png`;

  const [contentsResult, starredResult, issuesResult] =
    await Promise.allSettled([
      getGitHubRepoContents(currentUser.id, repoOwner, repoData.name),
      hasUserStarredRepo(currentUser.id, repoOwner, repoData.name),
      getGitHubOpenIssuesCount(
        currentUser.id,
        repoOwner,
        repoData.name,
        repoData.open_issues_count,
      ),
    ]);

  let files: GitHubRepoContentItem[] = [];
  if (contentsResult.status === "fulfilled") {
    files = contentsResult.value;
  } else {
    console.error("Failed to fetch repository file tree:", contentsResult.reason);
  }

  const initialStarred =
    starredResult.status === "fulfilled" ? starredResult.value : false;
  const exactOpenIssuesCount =
    issuesResult.status === "fulfilled"
      ? issuesResult.value
      : repoData.open_issues_count;

  let initialPath: string | null = null;
  let initialFile: GitHubFileDetails | null = null;
  let initialFileError: string | null = null;

  const normalizedQueryPath = path ? normalizeRepoPath(path) : null;
  if (normalizedQueryPath) {
    initialPath = normalizedQueryPath;
    try {
      initialFile = await getGitHubFileDetails(
        currentUser.id,
        repoOwner,
        repoData.name,
        normalizedQueryPath,
      );
    } catch (error) {
      console.error("Failed to fetch initial file:", error);
      initialFileError = "Could not load this file from GitHub.";
    }
  } else {
    const readmeEntry = files.find(
      (item) => item.type === "file" && README_PATTERN.test(item.name),
    );
    if (readmeEntry) {
      initialPath = readmeEntry.path;
      try {
        initialFile = await getGitHubFileDetails(
          currentUser.id,
          repoOwner,
          repoData.name,
          readmeEntry.path,
        );
      } catch (error) {
        console.error("Failed to fetch README:", error);
      }
    }
  }

  const repo = {
    id: repoData.id,
    name: repoData.name,
    full_name: repoData.full_name,
    description: repoData.description,
    language: repoData.language,
    html_url: repoData.html_url,
    stargazers_count: repoData.stargazers_count,
    forks_count: repoData.forks_count,
    open_issues_count: exactOpenIssuesCount,
    pushed_at: repoData.pushed_at,
    updated_at: repoData.updated_at,
    created_at: repoData.created_at,
    visibility: repoData.visibility,
    private: repoData.private,
    topics: repoData.topics ?? [],
    homepage: repoData.homepage,
    owner: {
      login: repoOwner,
      avatar_url: repoAvatarUrl,
    },
  };

  return (
    <RepoDetailPage
      repo={repo}
      files={files}
      initialPath={initialPath}
      initialFile={initialFile}
      initialFileError={initialFileError}
      initialStarred={initialStarred}
    />
  );
}
