import { notFound } from "next/navigation";
import { getUserByUsername } from "@/lib/db/queries";
import { getUserGitHubRepos, getGitHubRepoContents, getGitHubFileContent } from "@/lib/github-api";
import { getCurrentUser } from "@/lib/auth";
import RepoDetailPage from "./repo-detail-client";
import { unstable_noStore } from "next/cache";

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

export default async function RepoPage({ params, searchParams }: RepoPageProps) {
  unstable_noStore();
  const { id } = await params;
  const { owner, path } = await searchParams;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    notFound();
  }

  let repoData = null;
  let files: Array<{
    name: string;
    path: string;
    type: "file" | "dir" | "symlink" | "submodule";
    size: number;
    url: string;
    html_url: string | null;
  }> = [];
  let fileContent: string | null = null;
  let fileContentsCache: Record<string, string> = {};

  // If owner is provided, fetch that user's repos
  if (owner) {
    const user = await getUserByUsername(owner);
    if (user) {
      try {
        const repos = await getUserGitHubRepos(currentUser.id, {
          per_page: 100,
          sort: "updated",
        });
        repoData = repos.find((r) => r.name === id || r.full_name === `${owner}/${id}`);

        // Fetch file tree
        if (repoData) {
          try {
            files = await getGitHubRepoContents(currentUser.id, owner, repoData.name);

            // Preload content for small files (< 50KB)
            const smallFiles = files.filter((f) => f.type === "file" && f.size < 50000);
            for (const file of smallFiles) {
              try {
                const content = await getGitHubFileContent(currentUser.id, owner, repoData.name, file.path);
                if (content) {
                  fileContentsCache[file.path] = content;
                }
              } catch (error) {
                console.error(`Failed to preload content for ${file.path}:`, error);
              }
            }

            // Fetch file content if path is provided
            if (path) {
              try {
                fileContent = await getGitHubFileContent(currentUser.id, owner, repoData.name, path);
              } catch (error) {
                console.error("Failed to fetch file content:", error);
              }
            }
          } catch (error) {
            console.error("Failed to fetch file tree:", error);
          }
        }
      } catch (error) {
        console.error("Failed to fetch repos:", error);
      }
    }
  } else {
    // If no owner, try to find the repo in current user's repos
    try {
      const repos = await getUserGitHubRepos(currentUser.id, {
        per_page: 100,
        sort: "updated",
      });
      repoData = repos.find((r) => r.name === id);

      // Fetch file tree
      if (repoData) {
        try {
          files = await getGitHubRepoContents(currentUser.id, repoData.full_name.split("/")[0], repoData.name);

          // Preload content for small files (< 50KB)
          const smallFiles = files.filter((f) => f.type === "file" && f.size < 50000);
          for (const file of smallFiles) {
            try {
              const content = await getGitHubFileContent(currentUser.id, repoData.full_name.split("/")[0], repoData.name, file.path);
              if (content) {
                fileContentsCache[file.path] = content;
              }
            } catch (error) {
              console.error(`Failed to preload content for ${file.path}:`, error);
            }
          }

          // Fetch file content if path is provided
          if (path) {
            try {
              fileContent = await getGitHubFileContent(currentUser.id, repoData.full_name.split("/")[0], repoData.name, path);
            } catch (error) {
              console.error("Failed to fetch file content:", error);
            }
          }
        } catch (error) {
          console.error("Failed to fetch file tree:", error);
        }
      }
    } catch (error) {
      console.error("Failed to fetch repos:", error);
    }
  }

  if (!repoData) {
    notFound();
  }

  // Transform GitHub API response to match our interface
  const repo = {
    id: repoData.id,
    name: repoData.name,
    full_name: repoData.full_name,
    description: repoData.description,
    language: repoData.language,
    html_url: repoData.html_url,
    stargazers_count: repoData.stargazers_count,
    forks_count: repoData.forks_count,
    open_issues_count: repoData.open_issues_count,
    updated_at: repoData.updated_at,
    created_at: repoData.created_at,
    visibility: repoData.visibility,
    private: repoData.private,
    topics: repoData.topics,
    homepage: repoData.homepage,
    owner: {
      login: repoData.full_name.split("/")[0],
      avatar_url: `https://github.com/${repoData.full_name.split("/")[0]}.png`,
    },
  };

  return <RepoDetailPage repo={repo} files={files} fileContent={fileContent} fileContentsCache={fileContentsCache} />;
}
