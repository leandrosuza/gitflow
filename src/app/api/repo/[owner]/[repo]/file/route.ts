import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  GitHubApiError,
  InvalidGitHubPathError,
  getGitHubFileDetails,
  isValidGitHubSegment,
  normalizeRepoPath,
} from "@/lib/github-api";

export async function GET(
  request: NextRequest,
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

  const { searchParams } = new URL(request.url);
  const rawPath = searchParams.get("path") || "";
  const normalizedPath = normalizeRepoPath(rawPath);
  if (!normalizedPath) {
    return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
  }

  try {
    const details = await getGitHubFileDetails(
      currentUser.id,
      owner,
      repo,
      normalizedPath,
    );
    return NextResponse.json(details, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof InvalidGitHubPathError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("Failed to fetch file content:", error);
    return NextResponse.json(
      { error: "Failed to fetch file" },
      { status: 500 },
    );
  }
}
