import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAllOrganizationsWithDetails, getUserById } from "@/lib/db/queries";
import { getGitHubOrgMembers } from "@/lib/github-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = await params;
  const { searchParams } = new URL(request.url);
  const parsedLimit = Number.parseInt(searchParams.get("limit") || "50", 10);
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 100)
    : 50;

  try {
    // Get target user's GitHub username
    const targetUser = await getUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch all organizations via centralized query helper
    const allOrgs = await getAllOrganizationsWithDetails(currentUser.id);

    // For each org, check if user is a member via GitHub API
    const userOrgs = [];
    for (const org of allOrgs) {
      try {
        const members = await getGitHubOrgMembers(currentUser.id, org.slug, 100);
        const isMember = members.some(m => m.login === targetUser.githubUsername);
        if (isMember) {
          userOrgs.push({
            id: org.id,
            name: org.name,
            slug: org.slug,
            description: org.description,
            avatar: org.avatar,
            coverImage: org.coverImage,
            location: org.location,
            website: org.website,
            xp: org.xp,
            topics: org.topics,
            role: "Member",
            joinedAt: new Date().toISOString(),
          });
        }
      } catch {
        // If GitHub check fails, skip this org
        continue;
      }
    }

    return NextResponse.json(userOrgs.slice(0, limit), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to fetch user organizations:", error);
    return NextResponse.json(
      { error: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}
