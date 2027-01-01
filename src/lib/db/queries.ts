import { eq, and, desc, sql, or, like, gte } from "drizzle-orm";
import { db } from "./client";
import { users, sessions, projects, organizations, organizationMembers, organizationApplications } from "./schema";

// ---------- Session Queries ----------

export async function createSession(userId: string, token: string, expiresAt: Date) {
  await db.insert(sessions).values({ userId, token, expiresAt });
}

export async function deleteSessionByToken(token: string) {
  await db.delete(sessions).where(eq(sessions.token, token));
}

// ---------- User Queries ----------

export async function getUserGitHubToken(userId: string) {
  const [user] = await db
    .select({ githubAccessToken: users.githubAccessToken })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user?.githubAccessToken ?? null;
}

export async function updateUserGitHubProfile(userId: string, data: {
  githubUsername: string;
  githubUrl: string;
  company: string | null;
  website: string | null;
  openToWork: boolean;
  twitterUsername: string | null;
  githubUpdatedAt: Date;
}) {
  await db
    .update(users)
    .set(data)
    .where(eq(users.id, userId));
}

export async function updateLocalProfile(userId: string, data: {
  name: string;
  bio: string | null;
  location: string | null;
  website: string | null;
  company: string | null;
  headline: string | null;
  openToWork: boolean;
  workMode: string | null;
  workLocation: string | null;
  twitterUsername: string | null;
}) {
  await db
    .update(users)
    .set(data)
    .where(eq(users.id, userId));
}

export async function upsertUserFromGitHub(data: {
  githubId: string;
  username: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  website: string | null;
  twitterUsername: string | null;
  openToWork: boolean;
  githubAccessToken: string;
  githubUsername: string;
  githubUrl: string;
  githubUpdatedAt: Date;
}) {
  const existingUser = await getUserByGithubId(data.githubId);

  if (existingUser) {
    const [user] = await db
      .update(users)
      .set({
        username: data.username,
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        bio: data.bio,
        location: data.location,
        company: data.company,
        website: data.website,
        twitterUsername: data.twitterUsername,
        openToWork: data.openToWork,
        githubAccessToken: data.githubAccessToken,
        githubUsername: data.githubUsername,
        githubUrl: data.githubUrl,
        githubUpdatedAt: data.githubUpdatedAt,
      })
      .where(eq(users.id, existingUser.id))
      .returning();
    return user;
  } else {
    const [user] = await db
      .insert(users)
      .values({
        githubId: data.githubId,
        username: data.username,
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        bio: data.bio,
        location: data.location,
        company: data.company,
        website: data.website,
        twitterUsername: data.twitterUsername,
        openToWork: data.openToWork,
        githubAccessToken: data.githubAccessToken,
        githubUsername: data.githubUsername,
        githubUrl: data.githubUrl,
        githubUpdatedAt: data.githubUpdatedAt,
      })
      .returning();
    return user;
  }
}

export async function getUserById(id: string) {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

export async function getUserByGithubId(githubId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.githubId, githubId))
    .limit(1);
  return user ?? null;
}

export async function getUserByUsername(username: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  return user ?? null;
}

// ---------- Session Queries ----------

export async function getSessionByToken(token: string) {
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.token, token))
    .limit(1);
  return session ?? null;
}

export async function getUserBySessionToken(token: string) {
  const [row] = await db
    .select({ user: users, session: sessions })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);
  return row ?? null;
}

// ---------- Project Queries ----------

export async function getProjectsByOwner(ownerId: string) {
  return db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, ownerId))
    .orderBy(desc(projects.publishedAt));
}

export async function getProjectByGithubRepoId(githubRepoId: number) {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.githubRepoId, githubRepoId))
    .limit(1);
  return project ?? null;
}

export async function createProjectFromGitHubRepo(data: {
  ownerId: string;
  githubRepoId: number;
  name: string;
  description: string;
  language: string;
  languageColor?: string;
  repoUrl: string;
  stars: number;
  forks: number;
}) {
  const [project] = await db
    .insert(projects)
    .values({
      ownerId: data.ownerId,
      githubRepoId: data.githubRepoId,
      name: data.name,
      description: data.description,
      language: data.language,
      languageColor: data.languageColor,
      repoUrl: data.repoUrl,
      stars: data.stars,
      forks: data.forks,
      visibility: "public",
    })
    .returning();
  return project;
}

// ---------- Developer Listing Queries ----------

export const DEVELOPER_SHOW_FILTERS = ["all", "popular", "recent"] as const;
export const DEVELOPER_LEVEL_FILTERS = ["All", "Senior", "Pleno", "Junior", "Aprendiz"] as const;

export type DeveloperShowFilter = (typeof DEVELOPER_SHOW_FILTERS)[number];
export type DeveloperLevelFilter = (typeof DEVELOPER_LEVEL_FILTERS)[number];

export async function getDevelopers(filters: {
  search?: string;
  level?: string;
  show?: "all" | "popular" | "recent";
  currentUserId?: string;
  limit?: number;
  offset?: number;
}) {
  const { search, level, show, currentUserId, limit = 30, offset = 0 } = filters;

  const conditions = [];

  // Search filter (name or username)
  if (search && search.trim()) {
    const searchTerm = `%${search.toLowerCase()}%`;
    conditions.push(
      or(
        like(sql`LOWER(${users.name})`, searchTerm),
        like(sql`LOWER(${users.username})`, searchTerm)
      )
    );
  }

  // Level filter
  if (level && level !== "All") {
    const xpThresholds: Record<string, number> = {
      Aprendiz: 0,
      Junior: 1000,
      Pleno: 5000,
      Senior: 15000,
    };
    const xpMin = xpThresholds[level];
    conditions.push(gte(users.xp, xpMin));
  }

  // Show filter
  if (show === "popular") {
    conditions.push(sql`true = false`); // Remove popular filter since we don't have githubFollowers
  } else if (show === "recent") {
    conditions.push(sql`true = false`); // Remove recent filter since we don't have githubPublicRepos
  }

  // Build base query
  const developers = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      githubUsername: users.githubUsername,
      avatar: users.avatar,
      bio: users.bio,
      location: users.location,
      xp: users.xp,
      level: users.level,
      skills: users.skills,
      company: users.company,
      website: users.website,
      organizationsCount: sql<number>`(SELECT count(*)::int FROM ${organizationMembers} om WHERE om.user_id = ${users.id})`,
      isOwnProfile: currentUserId ? sql<boolean>`${users.id} = ${currentUserId}` : sql<boolean>`false`,
    })
    .from(users)
    .where(and(...conditions))
    .orderBy(desc(users.xp))
    .limit(limit)
    .offset(offset);

  // Map SQL fields to strongly typed booleans/numbers
  return developers;
}

export async function getDeveloperCount(filters: {
  search?: string;
  level?: string;
  show?: "all" | "popular" | "recent";
  currentUserId?: string;
}) {
  const { search, level, show } = filters;

  const conditions = [];

  // Search filter
  if (search && search.trim()) {
    const searchTerm = `%${search.toLowerCase()}%`;
    conditions.push(
      or(
        like(sql`LOWER(${users.name})`, searchTerm),
        like(sql`LOWER(${users.username})`, searchTerm)
      )
    );
  }

  // Level filter
  if (level && level !== "All") {
    const xpThresholds: Record<string, number> = {
      Aprendiz: 0,
      Junior: 1000,
      Pleno: 5000,
      Senior: 15000,
    };
    const xpMin = xpThresholds[level];
    conditions.push(gte(users.xp, xpMin));
  }

  // Show filter - disabled since we don't store github data
  if (show === "popular" || show === "recent") {
    conditions.push(sql`true = false`);
  }

  const query = db
    .select({ count: sql<number>`count(*)` })
    .from(users);

  if (conditions.length > 0) {
    query.where(and(...conditions));
  }

  const [result] = await query;
  return result?.count ?? 0;
}

// ---------- Organization Queries ----------

export async function getAllOrganizationsWithDetails(currentUserId?: string) {
  const rows = await db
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
      createdAt: organizations.createdAt,
      membersCount: sql<number>`(SELECT count(*)::int FROM ${organizationMembers} om WHERE om.organization_id = ${organizations.id})`,
      userRole: currentUserId
        ? sql<string | null>`(SELECT om.role::text FROM ${organizationMembers} om WHERE om.organization_id = ${organizations.id} AND om.user_id = ${currentUserId} LIMIT 1)`
        : sql<string | null>`NULL`,
    })
    .from(organizations)
    .orderBy(desc(organizations.createdAt));

  return rows.map((row) => ({
    ...row,
    membersCount: Number(row.membersCount ?? 0),
    isMember: Boolean(row.userRole),
    isAdmin: row.userRole === "Lead",
  }));
}

export async function getOrganizationByIdOrSlug(idOrSlug: string) {
  // Check if it's a valid UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const isUuid = uuidRegex.test(idOrSlug);

  // First try to find by slug (string), then by id (uuid)
  const [bySlug] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.slug, idOrSlug))
    .limit(1);
  
  if (bySlug) return bySlug;

  // If not found by slug and input looks like UUID, try by id
  if (isUuid) {
    const [byId] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, idOrSlug))
      .limit(1);
    return byId ?? null;
  }

  return null;
}

export async function upsertOrganization(data: {
  name: string;
  slug: string;
  description: string;
  avatar: string | null;
  coverImage: string | null;
  location: string | null;
  website: string | null;
  topics: string[];
  creatorUserId: string;
  creatorRole?: "Lead" | "Core Member" | "Member";
}) {
  const existing = await getOrganizationByIdOrSlug(data.slug);
  let orgRecord;

  if (existing) {
    const [updated] = await db
      .update(organizations)
      .set({
        name: data.name,
        description: data.description,
        avatar: data.avatar,
        coverImage: data.coverImage ?? existing.coverImage,
        location: data.location,
        website: data.website,
        topics: data.topics.length > 0 ? data.topics : existing.topics,
      })
      .where(eq(organizations.id, existing.id))
      .returning();
    orgRecord = updated;
  } else {
    const [inserted] = await db
      .insert(organizations)
      .values({
        name: data.name,
        slug: data.slug,
        description: data.description,
        avatar: data.avatar,
        coverImage: data.coverImage,
        location: data.location,
        website: data.website,
        topics: data.topics,
        creatorUserId: data.creatorUserId,
      })
      .returning();
    orgRecord = inserted;
  }

  await db
    .insert(organizationMembers)
    .values({
      organizationId: orgRecord.id,
      userId: data.creatorUserId,
      role: data.creatorRole ?? "Lead",
    })
    .onConflictDoUpdate({
      target: [organizationMembers.organizationId, organizationMembers.userId],
      set: {
        role: data.creatorRole ?? "Lead",
      },
    });

  return orgRecord;
}

export async function getOrganizationMembers(organizationId: string) {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      avatar: users.avatar,
      role: organizationMembers.role,
      joinedAt: organizationMembers.joinedAt,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(organizationMembers.organizationId, organizationId))
    .orderBy(organizationMembers.joinedAt);
}

export async function setOrganizationMembership(
  organizationId: string,
  userId: string,
  join: boolean,
) {
  if (join) {
    await db
      .insert(organizationMembers)
      .values({
        organizationId,
        userId,
        role: "Member",
      })
      .onConflictDoNothing();
  } else {
    await db
      .delete(organizationMembers)
      .where(
        and(eq(organizationMembers.organizationId, organizationId), eq(organizationMembers.userId, userId)),
      );
  }

  const [countRow] = await db
    .select({
      membersCount: sql<number>`count(*)::int`,
    })
    .from(organizationMembers)
    .where(eq(organizationMembers.organizationId, organizationId));

  return {
    isMember: join,
    membersCount: Number(countRow?.membersCount ?? 0),
  };
}

// ---------- Organization Application Queries ----------

export async function createApplication(organizationId: string, userId: string) {
  const [existing] = await db
    .select()
    .from(organizationApplications)
    .where(
      and(
        eq(organizationApplications.organizationId, organizationId),
        eq(organizationApplications.userId, userId),
        eq(organizationApplications.status, "pending")
      )
    )
    .limit(1);

  if (existing) {
    return { success: false, message: "Application already pending" };
  }

  await db.insert(organizationApplications).values({
    organizationId,
    userId,
    status: "pending",
  });

  return { success: true, message: "Application submitted" };
}

export async function getApplicationsByOrganization(organizationId: string) {
  return db
    .select({
      id: organizationApplications.id,
      userId: organizationApplications.userId,
      status: organizationApplications.status,
      createdAt: organizationApplications.createdAt,
      reviewedAt: organizationApplications.reviewedAt,
      reviewedBy: organizationApplications.reviewedBy,
      userName: users.name,
      userUsername: users.username,
      userAvatar: users.avatar,
    })
    .from(organizationApplications)
    .innerJoin(users, eq(organizationApplications.userId, users.id))
    .where(
      and(
        eq(organizationApplications.organizationId, organizationId),
        eq(organizationApplications.status, "pending")
      )
    )
    .orderBy(desc(organizationApplications.createdAt));
}

export async function reviewApplication(
  applicationId: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  orgSlug: string
) {
  const [application] = await db
    .select()
    .from(organizationApplications)
    .where(eq(organizationApplications.id, applicationId))
    .limit(1);

  if (!application) {
    return { success: false, message: "Application not found" };
  }

  await db
    .update(organizationApplications)
    .set({
      status,
      reviewedAt: new Date(),
      reviewedBy,
    })
    .where(eq(organizationApplications.id, applicationId));

  // If approved, add user as member
  if (status === "approved") {
    await db
      .insert(organizationMembers)
      .values({
        organizationId: application.organizationId,
        userId: application.userId,
        role: "Member",
      })
      .onConflictDoNothing();
  }

  return { success: true, message: `Application ${status}`, application };
}

export async function getUserApplicationStatus(organizationId: string, userId: string) {
  const [application] = await db
    .select()
    .from(organizationApplications)
    .where(
      and(
        eq(organizationApplications.organizationId, organizationId),
        eq(organizationApplications.userId, userId)
      )
    )
    .orderBy(desc(organizationApplications.createdAt))
    .limit(1);

  return application ?? null;
}




