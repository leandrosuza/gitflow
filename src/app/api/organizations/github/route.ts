import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { GitHubApiError, getUserGitHubOrgs } from "@/lib/github-api";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orgs, missingScope } = await getUserGitHubOrgs(currentUser.id);
    return NextResponse.json(
      {
        orgs,
        missingScope,
        githubUsername: currentUser.githubUsername ?? currentUser.username,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    console.error("Failed to fetch GitHub organizations:", error);
    return NextResponse.json(
      { error: "Failed to fetch organizations from GitHub" },
      { status: 500 },
    );
  }
}
