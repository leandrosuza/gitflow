import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { organizations, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getUserById } from "@/lib/db/queries";
import { getGitHubOrgMembers } from "@/lib/github-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50");

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get target user's GitHub username
    const targetUser = await getUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch all organizations from DB
    const allOrgs = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        description: organizations.description,
        avatar: organizations.avatar,
        coverImage: organizations.coverImage,
        location: organizations.location,
        website: organizations.website,
        xp: organizations.xp,
        topics: organizations.topics,
      })
      .from(organizations)
      .orderBy(desc(organizations.createdAt));

    // For each org, check if user is a member via GitHub API
    const userOrgs = [];
    for (const org of allOrgs) {
      try {
        const members = await getGitHubOrgMembers(currentUser.id, org.slug, 100);
        const isMember = members.some(m => m.login === targetUser.githubUsername);
        if (isMember) {
          userOrgs.push({
            ...org,
            role: "Member", // Simplified role since we only have GitHub data
            joinedAt: new Date().toISOString(), // We don't have actual join date from GitHub
          });
        }
      } catch {
        // If GitHub check fails, skip this org
        continue;
      }
    }

    return NextResponse.json(userOrgs.slice(0, limit));
  } catch (error) {
    console.error("Failed to fetch user organizations:", error);
    return NextResponse.json(
      { error: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}
