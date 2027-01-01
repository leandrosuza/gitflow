import { Suspense } from "react";
import { getUserByUsername, getProjectsByOwner, getUserById } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubRepos } from "@/lib/github-api";
import { ProfileView } from "./profile-view";
import { unstable_noStore } from "next/cache";

unstable_noStore();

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

  console.log("Profile data from DB:", {
    id: profile.id,
    githubFollowers: profile.githubFollowers,
    githubFollowing: profile.githubFollowing,
    githubPublicRepos: profile.githubPublicRepos,
  });

  // Load GitFlow projects
  const gitflowProjects = await getProjectsByOwner(profile.id);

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
    projects: gitflowProjects,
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
