import { Suspense } from "react";
import { getUserByUsername, getProjectsByOwner, getUserById, getUserTeams } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubRepos } from "@/lib/github-api";
import { ProfileView } from "./profile-view";
import { isFollowing } from "@/lib/db/queries";

interface ProfilePageProps {
  searchParams: {
    developer?: string;
    from?: string;
  };
}

async function ProfilePageContent({ searchParams }: ProfilePageProps) {
  const awaitedParams = await searchParams;
  const developerParam = awaitedParams.developer;
  const fromParam = awaitedParams.from;

  const currentUser = await getCurrentUser();
  let profile;
  let isOwnProfile = false;

  if (developerParam) {
    profile = await getUserByUsername(developerParam);
  }

  if (!profile && currentUser) {
    // Always fetch fresh data from DB for own profile
    profile = await getUserById(currentUser.id);
    isOwnProfile = true;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-fg-muted">Profile not found</p>
      </div>
    );
  }

  // Load GitFlow projects
  const gitflowProjects = await getProjectsByOwner(profile.id);

  // Load user teams
  const userTeams = await getUserTeams(profile.id, 50, 0);

  // Load GitHub repos only for own profile (need user's token)
  let githubRepos: any[] = [];
  if (isOwnProfile && profile.githubAccessToken) {
    try {
      githubRepos = await getUserGitHubRepos(profile.id, { sort: "updated", per_page: 30 });
    } catch (error) {
      console.error("Failed to fetch GitHub repos:", error);
    }
  }

  // Mark which GitHub repos are already published
  const publishedRepoIds = new Set(gitflowProjects.map(p => p.githubRepoId).filter(Boolean) as number[]);
  const reposWithPublishStatus = githubRepos.map(repo => ({
    ...repo,
    isPublished: publishedRepoIds.has(repo.id),
  }));

  // Check if current user is following the profile user
  let isProfileFollowing = false;
  if (currentUser && currentUser.id !== profile.id) {
    isProfileFollowing = await isFollowing(currentUser.id, profile.id);
  }

  const profileData = {
    id: profile.id,
    name: profile.name,
    username: profile.username,
    headline: profile.headline ?? undefined,
    location: profile.location ?? undefined,
    avatar: profile.avatar ?? undefined,
    coverImage: profile.coverImage ?? undefined,
    bio: profile.bio ?? undefined,
    followers: profile.githubFollowers,
    xp: profile.xp,
    level: profile.level,
    skills: profile.skills,
    openToWork: profile.openToWork,
    workMode: profile.workMode ?? undefined,
    workLocation: profile.workLocation ?? undefined,
    company: profile.company ?? undefined,
    website: profile.website ?? undefined,
    githubUrl: profile.githubUrl ?? undefined,
    githubPublicRepos: profile.githubPublicRepos,
    githubFollowers: profile.githubFollowers,
    githubFollowing: profile.githubFollowing,
    isFollowing: isProfileFollowing,
    projects: gitflowProjects,
    teams: userTeams,
    githubRepos: reposWithPublishStatus,
  };

  return (
    <ProfileView
      key={`${developerParam ?? "me"}-${fromParam ?? ""}`}
      profile={profileData}
      isOwnProfile={isOwnProfile}
      fromParam={fromParam ?? null}
    />
  );
}

export default function ProfilePage(props: ProfilePageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <ProfilePageContent {...props} />
    </Suspense>
  );
}
