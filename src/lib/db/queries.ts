import { eq, and, desc, sql, or, like, gte, lte } from "drizzle-orm";
import { db } from "./client";
import { users, sessions, follows, projects } from "./schema";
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
  await db.insert(follows).values({
    followerId,
    followingId,
  });
  await db
    .update(users)
    .set({ followersCount: sql`followers_count + 1` })
    .where(eq(users.id, followingId));

  // Tenta seguir no GitHub se tiver o username do alvo
  if (targetGithubUsername) {
    try {
      await followUserOnGitHub(followerId, targetGithubUsername);
    } catch (error) {
      console.error("Failed to follow on GitHub:", error);
      // Não falha a operação local se o GitHub falhar
    }
  }
}

export async function unfollowUser(followerId: string, followingId: string, targetGithubUsername?: string) {
  await db
    .delete(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      )
    );
  await db
    .update(users)
    .set({ followersCount: sql`GREATEST(followers_count - 1, 0)` })
    .where(eq(users.id, followingId));

  // Tenta deixar de seguir no GitHub se tiver o username do alvo
  if (targetGithubUsername) {
    try {
      await unfollowUserOnGitHub(followerId, targetGithubUsername);
    } catch (error) {
      console.error("Failed to unfollow on GitHub:", error);
      // Não falha a operação local se o GitHub falhar
    }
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
    const nextThresholds: Record<string, number> = {
      Aprendiz: 1000,
      Junior: 5000,
      Pleno: 15000,
      Senior: Infinity,
    };
    conditions.push(
      and(
        gte(users.xp, xpThresholds[level]),
        lte(users.xp, nextThresholds[level])
      )
    );
  }

  // Show filter
  if (show === "popular") {
    conditions.push(gte(users.followersCount, 2000));
  } else if (show === "recent") {
    conditions.push(gte(users.githubPublicRepos, 50));
  }

  const query = db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      githubUsername: users.githubUsername,
      avatar: users.avatar,
      bio: users.bio,
      location: users.location,
      followersCount: users.followersCount,
      githubFollowers: users.githubFollowers,
      githubFollowing: users.githubFollowing,
      githubPublicRepos: users.githubPublicRepos,
      xp: users.xp,
      level: users.level,
      skills: users.skills,
      company: users.company,
      website: users.website,
    })
    .from(users)
    .orderBy(desc(users.xp))
    .limit(limit)
    .offset(offset);

  if (conditions.length > 0) {
    query.where(and(...conditions));
  }

  const developers = await query;

  // If filtering by following, check follow status for each developer
  if (show === "following" && currentUserId) {
    const followingIds = developers.map((d) => d.id);
    const followRecords = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(
        and(
          eq(follows.followerId, currentUserId),
          sql`${follows.followingId} = ANY(${followingIds})`
        )
      );
    const followingSet = new Set(followRecords.map((f) => f.followingId));
    return developers.filter((d) => followingSet.has(d.id));
  }

  return developers;
}

export async function getDeveloperCount(filters: {
  search?: string;
  level?: string;
  show?: "all" | "following" | "popular" | "recent";
  currentUserId?: string;
}) {
  const { search, level, show, currentUserId } = filters;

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
    const nextThresholds: Record<string, number> = {
      Aprendiz: 1000,
      Junior: 5000,
      Pleno: 15000,
      Senior: Infinity,
    };
    conditions.push(
      and(
        gte(users.xp, xpThresholds[level]),
        lte(users.xp, nextThresholds[level])
      )
    );
  }

  // Show filter
  if (show === "popular") {
    conditions.push(gte(users.followersCount, 2000));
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
