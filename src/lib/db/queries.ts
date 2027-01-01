import { eq, and, desc, sql, or, like, gte } from "drizzle-orm";
import { db } from "./client";
import { users, sessions, follows, projects, teams, teamMembers } from "./schema";
import { followUserOnGitHub, unfollowUserOnGitHub } from "@/lib/github-api";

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
  githubPublicRepos: number;
  githubFollowers: number;
  githubFollowing: number;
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
  githubPublicRepos: number;
  githubFollowers: number;
  githubFollowing: number;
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
        githubPublicRepos: data.githubPublicRepos,
        githubFollowers: data.githubFollowers,
        githubFollowing: data.githubFollowing,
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
        githubPublicRepos: data.githubPublicRepos,
        githubFollowers: data.githubFollowers,
        githubFollowing: data.githubFollowing,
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

// ---------- Follow Queries ----------

export async function isFollowing(followerId: string, followingId: string) {
  const [follow] = await db
    .select()
    .from(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      )
    )
    .limit(1);
  return !!follow;
}

export async function followUser(followerId: string, followingId: string, targetGithubUsername?: string) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [followUser] START - followerId:`, followerId, "followingId:", followingId, "targetGithubUsername:", targetGithubUsername);

  await db.insert(follows).values({
    followerId,
    followingId,
  });

  console.log(`[${timestamp}] [followUser] DB insert done`);

  // Tenta seguir no GitHub se tiver o username do alvo
  if (targetGithubUsername) {
    console.log(`[${timestamp}] [followUser] Calling GitHub API follow...`);
    try {
      await followUserOnGitHub(followerId, targetGithubUsername);
      console.log(`[${timestamp}] [followUser] GitHub API follow success`);
    } catch (error) {
      console.error(`[${timestamp}] [followUser] GitHub API follow failed:`, error);
      // Não falha a operação local se o GitHub falhar
    }
  } else {
    console.log(`[${timestamp}] [followUser] No GitHub username, skipping GitHub API`);
  }
}

export async function unfollowUser(followerId: string, followingId: string, targetGithubUsername?: string) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [unfollowUser] START - followerId:`, followerId, "followingId:", followingId, "targetGithubUsername:", targetGithubUsername);

  await db
    .delete(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      )
    );

  console.log(`[${timestamp}] [unfollowUser] DB delete done`);

  // Tenta deixar de seguir no GitHub se tiver o username do alvo
  if (targetGithubUsername) {
    console.log(`[${timestamp}] [unfollowUser] Calling GitHub API unfollow...`);
    try {
      await unfollowUserOnGitHub(followerId, targetGithubUsername);
      console.log(`[${timestamp}] [unfollowUser] GitHub API unfollow success`);
    } catch (error) {
      console.error(`[${timestamp}] [unfollowUser] GitHub API unfollow failed:`, error);
      // Não falha a operação local se o GitHub falhar
    }
  } else {
    console.log(`[${timestamp}] [unfollowUser] No GitHub username, skipping GitHub API`);
  }
}

export async function getFollowers(userId: string, limit = 20, offset = 0) {
  return db
    .select({
      follower: users,
      followedAt: follows.createdAt,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followerId, users.id))
    .where(eq(follows.followingId, userId))
    .orderBy(desc(follows.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getFollowing(userId: string, limit = 20, offset = 0) {
  return db
    .select({
      following: users,
      followedAt: follows.createdAt,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followingId, users.id))
    .where(eq(follows.followerId, userId))
    .orderBy(desc(follows.createdAt))
    .limit(limit)
    .offset(offset);
}

// ---------- Developer Listing Queries ----------

export const DEVELOPER_SHOW_FILTERS = ["all", "following", "popular", "recent"] as const;
export const DEVELOPER_LEVEL_FILTERS = ["All", "Senior", "Pleno", "Junior", "Aprendiz"] as const;

export type DeveloperShowFilter = (typeof DEVELOPER_SHOW_FILTERS)[number];
export type DeveloperLevelFilter = (typeof DEVELOPER_LEVEL_FILTERS)[number];

export async function getDevelopers(filters: {
  search?: string;
  level?: string;
  show?: "all" | "following" | "popular" | "recent";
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
    conditions.push(gte(users.githubFollowers, 2000));
  } else if (show === "recent") {
    conditions.push(gte(users.githubPublicRepos, 50));
  } else if (show === "following" && currentUserId) {
    conditions.push(sql`${follows.followerId} IS NOT NULL`);
  }

  // Build base query with LEFT JOIN for follow status (optimized)
  const developers = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      githubUsername: users.githubUsername,
      avatar: users.avatar,
      bio: users.bio,
      location: users.location,
      githubFollowers: users.githubFollowers,
      githubFollowing: users.githubFollowing,
      githubPublicRepos: users.githubPublicRepos,
      xp: users.xp,
      level: users.level,
      skills: users.skills,
      company: users.company,
      website: users.website,
      isFollowing: sql`CASE WHEN ${follows.followerId} IS NOT NULL THEN true ELSE false END`,
      teamsCount: sql<number>`(SELECT count(*)::int FROM ${teamMembers} tm WHERE tm.user_id = ${users.id})`,
    })
    .from(users)
    .leftJoin(follows, and(
      eq(follows.followingId, users.id),
      currentUserId ? eq(follows.followerId, currentUserId) : sql`false`
    ))
    .where(and(...conditions))
    .orderBy(desc(users.xp))
    .limit(limit)
    .offset(offset);

  // Map SQL fields to strongly typed booleans/numbers
  return developers.map((d) => ({
    ...d,
    isFollowing: Boolean(d.isFollowing),
    teamsCount: Number(d.teamsCount ?? 0),
  }));
}

// ---------- User Followers/Following/Repos Queries ----------

export async function getUserFollowers(userId: string, limit = 50, offset = 0) {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      avatar: users.avatar,
      bio: users.bio,
      githubFollowers: users.githubFollowers,
      level: users.level,
      xp: users.xp,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followerId, users.id))
    .where(eq(follows.followingId, userId))
    .orderBy(desc(follows.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getUserFollowing(userId: string, limit = 50, offset = 0) {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      avatar: users.avatar,
      bio: users.bio,
      githubFollowers: users.githubFollowers,
      level: users.level,
      xp: users.xp,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followingId, users.id))
    .where(eq(follows.followerId, userId))
    .orderBy(desc(follows.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getDeveloperCount(filters: {
  search?: string;
  level?: string;
  show?: "all" | "following" | "popular" | "recent";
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

  // Show filter
  if (show === "popular") {
    conditions.push(gte(users.githubFollowers, 2000));
  } else if (show === "recent") {
    conditions.push(gte(users.githubPublicRepos, 50));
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

// ---------- Team Queries ----------

export async function getUserTeams(userId: string, limit = 50, offset = 0) {
  return db
    .select({
      id: teams.id,
      name: teams.name,
      slug: teams.slug,
      description: teams.description,
      mission: teams.mission,
      avatar: teams.avatar,
      coverImage: teams.coverImage,
      location: teams.location,
      website: teams.website,
      xp: teams.xp,
      topics: teams.topics,
      role: teamMembers.role,
      joinedAt: teamMembers.joinedAt,
      membersCount: sql<number>`(SELECT count(*)::int FROM ${teamMembers} tm WHERE tm.team_id = ${teams.id})`,
    })
    .from(teamMembers)
    .innerJoin(teams, eq(teamMembers.teamId, teams.id))
    .where(eq(teamMembers.userId, userId))
    .orderBy(desc(teamMembers.joinedAt))
    .limit(limit)
    .offset(offset);
}

export async function getTeamMembers(teamId: string) {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      avatar: users.avatar,
      bio: users.bio,
      level: users.level,
      xp: users.xp,
      role: teamMembers.role,
      joinedAt: teamMembers.joinedAt,
    })
    .from(teamMembers)
    .innerJoin(users, eq(teamMembers.userId, users.id))
    .where(eq(teamMembers.teamId, teamId))
    .orderBy(desc(teamMembers.joinedAt));
}

export async function setTeamMemberRole(teamId: string, userId: string, role: "Lead" | "Core Member" | "Member") {
  await db
    .update(teamMembers)
    .set({ role })
    .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getTeamByIdOrSlug(identifier: string) {
  const condition = UUID_REGEX.test(identifier)
    ? or(eq(teams.id, identifier), eq(teams.slug, identifier))
    : eq(teams.slug, identifier);

  const [team] = await db.select().from(teams).where(condition).limit(1);
  return team ?? null;
}

export async function getAllTeamsWithDetails(currentUserId?: string) {
  const rows = await db
    .select({
      id: teams.id,
      name: teams.name,
      slug: teams.slug,
      description: teams.description,
      mission: teams.mission,
      avatar: teams.avatar,
      coverImage: teams.coverImage,
      location: teams.location,
      website: teams.website,
      xp: teams.xp,
      topics: teams.topics,
      createdAt: teams.createdAt,
      membersCount: sql<number>`(SELECT count(*)::int FROM ${teamMembers} tm WHERE tm.team_id = ${teams.id})`,
      userRole: currentUserId
        ? sql<string | null>`(SELECT tm.role::text FROM ${teamMembers} tm WHERE tm.team_id = ${teams.id} AND tm.user_id = ${currentUserId} LIMIT 1)`
        : sql<string | null>`NULL`,
    })
    .from(teams)
    .orderBy(desc(teams.createdAt));

  return rows.map((row) => ({
    ...row,
    membersCount: Number(row.membersCount ?? 0),
    isMember: Boolean(row.userRole),
    isAdmin: row.userRole === "Lead",
  }));
}

export async function upsertTeamOrganization(data: {
  name: string;
  slug: string;
  description: string;
  mission: string;
  avatar: string | null;
  coverImage: string | null;
  location: string | null;
  website: string | null;
  topics: string[];
  creatorUserId: string;
  creatorRole?: "Lead" | "Core Member" | "Member";
}) {
  const existing = await getTeamByIdOrSlug(data.slug);
  let teamRecord;

  if (existing) {
    const [updated] = await db
      .update(teams)
      .set({
        name: data.name,
        description: data.description,
        mission: data.mission,
        avatar: data.avatar,
        coverImage: data.coverImage ?? existing.coverImage,
        location: data.location,
        website: data.website,
        topics: data.topics.length > 0 ? data.topics : existing.topics,
      })
      .where(eq(teams.id, existing.id))
      .returning();
    teamRecord = updated;
  } else {
    const [inserted] = await db
      .insert(teams)
      .values({
        name: data.name,
        slug: data.slug,
        description: data.description,
        mission: data.mission,
        avatar: data.avatar,
        coverImage: data.coverImage,
        location: data.location,
        website: data.website,
        topics: data.topics,
      })
      .returning();
    teamRecord = inserted;
  }

  await db
    .insert(teamMembers)
    .values({
      teamId: teamRecord.id,
      userId: data.creatorUserId,
      role: data.creatorRole ?? "Lead",
    })
    .onConflictDoUpdate({
      target: [teamMembers.teamId, teamMembers.userId],
      set: {
        role: data.creatorRole ?? "Lead",
      },
    });

  return teamRecord;
}

export async function setTeamMembership(
  teamId: string,
  userId: string,
  join: boolean,
) {
  if (join) {
    await db
      .insert(teamMembers)
      .values({
        teamId,
        userId,
        role: "Member",
      })
      .onConflictDoNothing();
  } else {
    await db
      .delete(teamMembers)
      .where(
        and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)),
      );
  }

  const [countRow] = await db
    .select({
      membersCount: sql<number>`count(*)::int`,
    })
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId));

  return {
    isMember: join,
    membersCount: Number(countRow?.membersCount ?? 0),
  };
}
