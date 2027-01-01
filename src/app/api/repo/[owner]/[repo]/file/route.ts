import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getGitHubFileContent } from "@/lib/github-api";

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
    const content = await getGitHubFileContent(currentUser.id, owner, repo, path);
    if (content === null) {
      return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
    }
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("Failed to fetch file content:", error);
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}
