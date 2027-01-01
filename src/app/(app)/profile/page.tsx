import { Suspense } from "react";
import { getUserByUsername, getProjectsByOwner, getUserById, getUserTeams, updateUserGitHubProfile } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubRepos, getPublicGitHubUser } from "@/lib/github-api";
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

  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [ProfilePage] START - developerParam:`, developerParam);

  let currentUser = await getCurrentUser();
  console.log(`[${timestamp}] [ProfilePage] Current user:`, currentUser?.username);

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

  console.log(`[${timestamp}] [ProfilePage] Profile found:`, profile?.username, "githubUsername:", profile?.githubUsername);

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-fg-muted">Profile not found</p>
      </div>
    );
  }

  // Fetch fresh GitHub data to ensure counts are up-to-date
  if (profile.githubUsername) {
    console.log(`[${timestamp}] [ProfilePage] Fetching fresh GitHub data for:`, profile.githubUsername);
    const ghUser = await getPublicGitHubUser(profile.githubUsername);
    if (ghUser) {
      console.log(`[${timestamp}] [ProfilePage] GitHub data received - followers:`, ghUser.followers, "following:", ghUser.following, "repos:", ghUser.public_repos);
      await updateUserGitHubProfile(profile.id, {
        githubUsername: ghUser.login,
        githubUrl: ghUser.html_url,
        company: ghUser.company,
        website: ghUser.blog,
        twitterUsername: ghUser.twitter_username,
        openToWork: ghUser.hireable ?? false,
        githubPublicRepos: ghUser.public_repos,
        githubFollowers: ghUser.followers,
        githubFollowing: ghUser.following,
        githubUpdatedAt: new Date(ghUser.updated_at),
      });
      console.log(`[${timestamp}] [ProfilePage] Database updated with GitHub data`);
      // Refresh profile data after update
      profile = await getUserById(profile.id);
      console.log(`[${timestamp}] [ProfilePage] Profile refreshed - DB followers:`, profile.githubFollowers, "DB following:", profile.githubFollowing);
    } else {
      console.log(`[${timestamp}] [ProfilePage] Failed to fetch GitHub data`);
    }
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

  // Use updated profile data after sync
  const displayProfile = profile;

  const profileData = {
    id: displayProfile.id,
    name: displayProfile.name,
    username: displayProfile.username,
    headline: displayProfile.headline ?? undefined,
    location: displayProfile.location ?? undefined,
    avatar: displayProfile.avatar ?? undefined,
    coverImage: displayProfile.coverImage ?? undefined,
    bio: displayProfile.bio ?? undefined,
    xp: displayProfile.xp,
    level: displayProfile.level,
    skills: displayProfile.skills,
    openToWork: displayProfile.openToWork,
    workMode: displayProfile.workMode ?? undefined,
    workLocation: displayProfile.workLocation ?? undefined,
    company: displayProfile.company ?? undefined,
    website: displayProfile.website ?? undefined,
    githubUrl: displayProfile.githubUrl ?? undefined,
    githubPublicRepos: displayProfile.githubPublicRepos,
    githubFollowers: displayProfile.githubFollowers,
    githubFollowing: displayProfile.githubFollowing,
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
