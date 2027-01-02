import { eq, ne, and, desc, sql, or, like, gte } from "drizzle-orm";
import { db } from "./client";
import {
  users,
  sessions,
  projects,
  organizations,
  organizationMembers,
  organizationApplications,
  userExperience,
} from "./schema";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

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
  avatar: string | null;
  githubUpdatedAt: Date;
}) {
  await db
    .update(users)
    .set(data)
    .where(eq(users.id, userId));
}

export async function updateUserAvatar(userId: string, avatar: string | null, githubUpdatedAt: Date = new Date()) {
  if (!isUuid(userId)) return;
  await db
    .update(users)
    .set({ avatar, githubUpdatedAt })
    .where(eq(users.id, userId));
}

export async function updateLocalProfile(userId: string, data: {
  name: string;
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

export async function updateUserSkills(userId: string, skills: string[]) {
  if (!isUuid(userId)) return null;
  const [updated] = await db
    .update(users)
    .set({ skills })
    .where(eq(users.id, userId))
    .returning({ skills: users.skills });
  return updated ?? null;
}

export async function updateUserLanguage(userId: string, language: string) {
  if (!isUuid(userId)) return null;
  const [updated] = await db
    .update(users)
    .set({ language })
    .where(eq(users.id, userId))
    .returning({ language: users.language });
  return updated ?? null;
}

export async function updateUserPublicSlug(userId: string, publicSlug: string) {
  if (!isUuid(userId)) {
    return { status: "not_found" as const };
  }

  const normalized = publicSlug.trim().toLowerCase();

  // Prevent claiming another user's custom public slug or GitHub username
  const [conflict] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        ne(users.id, userId),
        or(
          sql`LOWER(${users.publicSlug}) = ${normalized}`,
          sql`LOWER(${users.username}) = ${normalized}`,
        ),
      ),
    )
    .limit(1);

  if (conflict) {
    return { status: "conflict" as const };
  }

  const [updated] = await db
    .update(users)
    .set({ publicSlug: normalized })
    .where(eq(users.id, userId))
    .returning({ publicSlug: users.publicSlug });

  if (!updated) {
    return { status: "not_found" as const };
  }

  return { status: "ok" as const, publicSlug: updated.publicSlug ?? normalized };
}

export async function upsertUserFromGitHub(data: {
  githubId: string;
  username: string;
  name: string;
  email: string;
  avatar: string | null;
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
  if (!isUuid(id)) return null;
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

export async function getUserByUsernameOrPublicSlug(identifier: string) {
  const cleaned = identifier.trim();
  if (!cleaned) return null;
  const lowered = cleaned.toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(
      or(
        eq(users.username, cleaned),
        sql`LOWER(${users.username}) = ${lowered}`,
        sql`LOWER(${users.publicSlug}) = ${lowered}`,
      ),
    )
    .limit(1);
  return user ?? null;
}

// ---------- User Experience Queries ----------

export interface UserExperienceInput {
  company: string;
  role: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
}

export async function getUserExperiences(userId: string) {
  if (!isUuid(userId)) return [];
  return db
    .select({
      id: userExperience.id,
      company: userExperience.company,
      role: userExperience.role,
      startDate: userExperience.startDate,
      endDate: userExperience.endDate,
      isCurrent: userExperience.isCurrent,
      description: userExperience.description,
      createdAt: userExperience.createdAt,
      updatedAt: userExperience.updatedAt,
    })
    .from(userExperience)
    .where(eq(userExperience.userId, userId))
    .orderBy(
      desc(userExperience.isCurrent),
      desc(userExperience.startDate),
      desc(userExperience.createdAt),
    );
}

export async function createUserExperience(
  userId: string,
  data: UserExperienceInput,
) {
  if (!isUuid(userId)) return null;
  const [created] = await db
    .insert(userExperience)
    .values({
      userId,
      company: data.company,
      role: data.role,
      startDate: data.startDate,
      endDate: data.isCurrent ? null : data.endDate,
      isCurrent: data.isCurrent,
      description: data.description,
    })
    .returning({
      id: userExperience.id,
      company: userExperience.company,
      role: userExperience.role,
      startDate: userExperience.startDate,
      endDate: userExperience.endDate,
      isCurrent: userExperience.isCurrent,
      description: userExperience.description,
      createdAt: userExperience.createdAt,
      updatedAt: userExperience.updatedAt,
    });
  return created ?? null;
}

export async function updateUserExperience(
  id: string,
  userId: string,
  data: UserExperienceInput,
) {
  if (!isUuid(id) || !isUuid(userId)) return null;
  const [updated] = await db
    .update(userExperience)
    .set({
      company: data.company,
      role: data.role,
      startDate: data.startDate,
      endDate: data.isCurrent ? null : data.endDate,
      isCurrent: data.isCurrent,
      description: data.description,
      updatedAt: new Date(),
    })
    .where(and(eq(userExperience.id, id), eq(userExperience.userId, userId)))
    .returning({
      id: userExperience.id,
      company: userExperience.company,
      role: userExperience.role,
      startDate: userExperience.startDate,
      endDate: userExperience.endDate,
      isCurrent: userExperience.isCurrent,
      description: userExperience.description,
      createdAt: userExperience.createdAt,
      updatedAt: userExperience.updatedAt,
    });
  return updated ?? null;
}

export async function deleteUserExperience(id: string, userId: string) {
  if (!isUuid(id) || !isUuid(userId)) return false;
  const deleted = await db
    .delete(userExperience)
    .where(and(eq(userExperience.id, id), eq(userExperience.userId, userId)))
    .returning({ id: userExperience.id });
  return deleted.length > 0;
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
      location: users.location,
      xp: users.xp,
      level: users.level,
      skills: users.skills,
      company: users.company,
      website: users.website,
      organizationsCount: sql<number>`0`, // TODO: Fetch from GitHub API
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
// NOTE: Members are fetched directly from GitHub API
// No local cache - always fresh data from GitHub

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
      creatorUserId: organizations.creatorUserId,
    })
    .from(organizations)
    .orderBy(desc(organizations.createdAt));

  return rows.map((row) => ({
    ...row,
    membersCount: 0,
    isMember: false,
    isAdmin: currentUserId ? row.creatorUserId === currentUserId : false,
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

    // Add creator as admin member
    if (data.creatorUserId) {
      await db.insert(organizationMembers).values({
        organizationId: inserted.id,
        userId: data.creatorUserId,
        role: "admin",
      });
    }
  }

  return orgRecord;
}

export async function deleteOrganizationById(organizationId: string) {
  if (!isUuid(organizationId)) return false;
  const deleted = await db
    .delete(organizations)
    .where(eq(organizations.id, organizationId))
    .returning({ id: organizations.id });
  return deleted.length > 0;
}

// ---------- Organization Member Queries ----------

export async function getOrganizationMembers(organizationId: string) {
  const members = await db
    .select({
      id: organizationMembers.id,
      organizationId: organizationMembers.organizationId,
      userId: organizationMembers.userId,
      role: organizationMembers.role,
      joinedAt: organizationMembers.joinedAt,
      user: {
        id: users.id,
        username: users.username,
        name: users.name,
        avatar: users.avatar,
      },
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(organizationMembers.organizationId, organizationId))
    .orderBy(organizationMembers.joinedAt);

  return members.map((member) => ({
    id: member.id,
    userId: member.userId,
    name: member.user.name || member.user.username,
    username: member.user.username,
    avatar: member.user.avatar || "",
    role: member.role === "admin" ? "Lead" : "Member",
    joinedAt: member.joinedAt.toISOString(),
  }));
}

export async function getUserOrganizations(userId: string) {
  const memberships = await db
    .select({
      organizationId: organizationMembers.organizationId,
      role: organizationMembers.role,
      joinedAt: organizationMembers.joinedAt,
    })
    .from(organizationMembers)
    .where(eq(organizationMembers.userId, userId));

  return memberships;
}

export async function addOrganizationMember(organizationId: string, userId: string, role: "admin" | "member" = "member") {
  try {
    await db.insert(organizationMembers).values({
      organizationId,
      userId,
      role,
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to add organization member:", error);
    return { success: false, error: "Failed to add member" };
  }
}

export async function removeOrganizationMember(organizationId: string, userId: string) {
  try {
    await db
      .delete(organizationMembers)
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId)
        )
      );
    return { success: true };
  } catch (error) {
    console.error("Failed to remove organization member:", error);
    return { success: false, error: "Failed to remove member" };
  }
}

export async function updateOrganizationMemberRole(organizationId: string, userId: string, role: "admin" | "member") {
  try {
    await db
      .update(organizationMembers)
      .set({ role })
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId)
        )
      );
    return { success: true };
  } catch (error) {
    console.error("Failed to update organization member role:", error);
    return { success: false, error: "Failed to update role" };
  }
}

export async function isUserOrganizationMember(organizationId: string, userId: string) {
  const [member] = await db
    .select()
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .limit(1);
  return !!member;
}

// ---------- Organization Application Queries ----------

export async function createApplication(organizationId: string, userId: string) {
  // Check if user is already a member
  const [existingMember] = await db
    .select()
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .limit(1);

  if (existingMember) {
    return { success: false, message: "You are already a member" };
  }

  const [existingApplication] = await db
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

  if (existingApplication) {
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
  organizationId: string,
  status: "approved" | "rejected",
  reviewedBy: string
) {
  if (!isUuid(applicationId) || !isUuid(organizationId)) {
    return { success: false, message: "Application not found" };
  }

  const [application] = await db
    .select()
    .from(organizationApplications)
    .where(eq(organizationApplications.id, applicationId))
    .limit(1);

  if (!application) {
    return { success: false, message: "Application not found" };
  }

  if (application.organizationId !== organizationId) {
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
    try {
      await db.insert(organizationMembers).values({
        organizationId,
        userId: application.userId,
        role: "member",
      });
    } catch (error) {
      console.error("Failed to add user as member:", error);
    }
  }

  return { success: true, message: `Application ${status}` };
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



