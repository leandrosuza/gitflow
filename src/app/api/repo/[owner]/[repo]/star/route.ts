import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import {
  GitHubApiError,
  InvalidGitHubPathError,
  getGitHubRepo,
  hasUserStarredRepo,
  isValidGitHubSegment,
  starGitHubRepo,
  unstarGitHubRepo,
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
    const [starred, repoData] = await Promise.all([
      hasUserStarredRepo(currentUser.id, owner, repo),
      getGitHubRepo(currentUser.id, owner, repo),
    ]);

    return NextResponse.json(
      { starred, stargazersCount: repoData.stargazers_count },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Failed to check star status" },
      { status: 500 },
    );
  }
}

async function handleToggle(
  request: NextRequest,
  params: Promise<{ owner: string; repo: string }>,
  shouldStar: boolean,
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { owner, repo } = await params;
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    return NextResponse.json({ error: "Invalid repository" }, { status: 400 });
  }

  try {
    const result = shouldStar
      ? await starGitHubRepo(currentUser.id, owner, repo)
      : await unstarGitHubRepo(currentUser.id, owner, repo);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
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
    console.error("Failed to update GitHub star:", error);
    return NextResponse.json(
      { error: "Failed to update star on GitHub" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  return handleToggle(request, params, true);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  return handleToggle(request, params, false);
}
