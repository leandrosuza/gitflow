import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeamByIdOrSlug } from "@/lib/db/queries";
import { checkGitHubOrgHandle, GitHubApiError } from "@/lib/github-api";

const GITHUB_ORG_HANDLE_RE = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;

export async function GET(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slug = (request.nextUrl.searchParams.get("slug") ?? "")
    .trim()
    .toLowerCase();

  if (!slug || !GITHUB_ORG_HANDLE_RE.test(slug)) {
    return NextResponse.json(
      {
        valid: false,
        existsInGitFlow: false,
        githubStatus: "invalid",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const [dbOrg, ghCheck] = await Promise.all([
      getTeamByIdOrSlug(slug),
      checkGitHubOrgHandle(currentUser.id, slug).catch((error) => {
        if (error instanceof GitHubApiError && error.status === 401) {
          throw error;
        }
        return { status: "unknown" as const };
      }),
    ]);

    return NextResponse.json(
      {
        valid: true,
        existsInGitFlow: Boolean(dbOrg),
        githubStatus: ghCheck.status,
        githubOrg: "org" in ghCheck ? ghCheck.org : undefined,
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
    return NextResponse.json(
      { error: "Failed to check organization handle" },
      { status: 500 },
    );
  }
}
