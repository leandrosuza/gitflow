import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  GitHubApiError,
  InvalidGitHubPathError,
  getGitHubOpenIssuesCount,
  getGitHubRepo,
  hasUserStarredRepo,
  isValidGitHubSegment,
} from "@/lib/github-api";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { owner, repo } = await params;
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    return NextResponse.json({ error: "Invalid repository" }, { status: 400 });
  }

  try {
    const repoData = await getGitHubRepo(currentUser.id, owner, repo);
    const repoOwner = repoData.owner?.login || repoData.full_name.split("/")[0];

    const [starredResult, issuesResult] = await Promise.allSettled([
      hasUserStarredRepo(currentUser.id, repoOwner, repoData.name),
      getGitHubOpenIssuesCount(
        currentUser.id,
        repoOwner,
        repoData.name,
        repoData.open_issues_count,
      ),
    ]);

    const starred =
      starredResult.status === "fulfilled" ? starredResult.value : false;
    const openIssuesCount =
      issuesResult.status === "fulfilled"
        ? issuesResult.value
        : repoData.open_issues_count;

    return NextResponse.json(
      {
        description: repoData.description,
        language: repoData.language,
        html_url: repoData.html_url,
        stargazers_count: repoData.stargazers_count,
        forks_count: repoData.forks_count,
        open_issues_count: openIssuesCount,
        pushed_at: repoData.pushed_at,
        updated_at: repoData.updated_at,
        created_at: repoData.created_at,
        visibility: repoData.visibility,
        private: repoData.private,
        topics: repoData.topics ?? [],
        homepage: repoData.homepage,
        starred,
        owner: {
          login: repoOwner,
          avatar_url:
            repoData.owner?.avatar_url || `https://github.com/${repoOwner}.png`,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof InvalidGitHubPathError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    console.error("Failed to refresh GitHub repo details:", error);
    return NextResponse.json(
      { error: "Failed to refresh repository details" },
      { status: 500 },
    );
  }
}
