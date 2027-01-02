import { NextResponse } from "next/server";
import { getAllOrganizationsWithDetails } from "@/lib/db/queries";
import { getGitHubOrgMembershipRole } from "@/lib/github-api";
import { getUserById } from "@/lib/db/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const user = await getUserById(userId);
    if (!user || !user.githubAccessToken) {
      return NextResponse.json({ organizations: [] });
    }

    // Load all published organizations from GitFlow
    const allOrgs = await getAllOrganizationsWithDetails(userId);

    // Filter organizations where this user is a member on GitHub
    const userOrgs = await Promise.all(
      allOrgs.map(async (org) => {
        try {
          const membership = await getGitHubOrgMembershipRole(userId, org.slug);
          if (membership && (membership.role === "admin" || membership.role === "member")) {
            return {
              id: org.id,
              name: org.name,
              slug: org.slug,
              description: org.description,
              avatar: org.avatar,
              role: membership.role === "admin" ? "Lead" : "Member",
            };
          }
          return null;
        } catch {
          return null;
        }
      })
    );

    const organizations = userOrgs.filter((org): org is NonNullable<typeof org> => org !== null);

    return NextResponse.json(
      { organizations, count: organizations.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to list user organizations:", error);
    return NextResponse.json(
      { organizations: [], count: 0 },
      { status: 500 },
    );
  }
}
