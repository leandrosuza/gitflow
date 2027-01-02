import { NextRequest, NextResponse } from "next/server";
import { getUserOrganizations } from "@/lib/db/queries";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { userIds: string[] };
    const { userIds } = body;

    if (!userIds || !Array.isArray(userIds)) {
      return NextResponse.json({ error: "userIds array required" }, { status: 400 });
    }

    // Fetch organization counts for all users in parallel
    const orgCounts = await Promise.all(
      userIds.map(async (userId) => {
        try {
          const memberships = await getUserOrganizations(userId);
          return { userId, count: memberships.length };
        } catch {
          return { userId, count: 0 };
        }
      })
    );

    // Convert to map for easy lookup
    const countsMap: Record<string, number> = {};
    orgCounts.forEach(({ userId, count }) => {
      countsMap[userId] = count;
    });

    return NextResponse.json(countsMap);
  } catch (error) {
    console.error("[OrgBatch] Failed to fetch organization counts:", error);
    return NextResponse.json({ error: "Failed to fetch organization counts" }, { status: 500 });
  }
}
