import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getGitHubRepoContents } from "@/lib/github-api";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path") || "";

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contents = await getGitHubRepoContents(currentUser.id, owner, repo, path);
    return NextResponse.json(contents);
  } catch (error) {
    console.error("Failed to fetch repo contents:", error);
    return NextResponse.json({ error: "Failed to fetch contents" }, { status: 500 });
  }
}
