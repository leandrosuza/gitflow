import { Suspense } from "react";
import {
  getUserByUsernameOrPublicSlug,
  getProjectsByOwner,
  getUserById,
  getUserExperiences,
  getAllOrganizationsWithDetails,
} from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubRepos, syncGitHubProfile, getGitHubOrgMembershipRole, getGitHubOrgMembers, getGitHubOrgRepos } from "@/lib/github-api";
import { ProfileView } from "./profile-view";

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

  console.log("[ProfilePage] START - developerParam:", developerParam);

  let currentUser = await getCurrentUser();
  console.log("[ProfilePage] Current user:", currentUser?.username);

  let profile;
  let isOwnProfile = false;

  if (developerParam) {
    profile = await getUserByUsernameOrPublicSlug(developerParam);
    // Check if the loaded profile belongs to current user
    if (currentUser && profile && profile.id === currentUser.id) {
      isOwnProfile = true;
    }
  }

  if (!profile && currentUser) {
    // Always fetch fresh data from DB for own profile
    profile = await getUserById(currentUser.id);
    isOwnProfile = true;
  }

  console.log("[ProfilePage] Profile found:", profile?.username, "githubUsername:", profile?.githubUsername);

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-fg-muted">Profile not found</p>
      </div>
    );
  }

  // Load GitFlow projects and work experiences in parallel
  const [gitflowProjects, userExperiences] = await Promise.all([
    getProjectsByOwner(profile.id),
    getUserExperiences(profile.id),
  ]);

  // Load GitHub repos and organizations for any profile with GitHub access
  let githubRepos: any[] = [];
  let githubProfile: any = null;
  let profileOrgs: any[] = [];
  
  if (profile.githubAccessToken) {
    try {
      // Sync profile from GitHub to get fresh bio (only for own profile)
      if (isOwnProfile) {
        githubProfile = await syncGitHubProfile(profile.id);
        githubRepos = await getUserGitHubRepos(profile.id, { sort: "updated", per_page: 30 });
      }
      
      // Load all published organizations from GitFlow
      const allOrgs = await getAllOrganizationsWithDetails(profile.id);
      
      // Filter organizations where this user is a member on GitHub
      const userOrgs = await Promise.all(
        allOrgs.map(async (org) => {
          try {
            const membership = await getGitHubOrgMembershipRole(profile.id, org.slug);
            if (membership && (membership.role === "admin" || membership.role === "member")) {
              const [ghMembers, ghRepos] = await Promise.all([
                getGitHubOrgMembers(profile.id, org.slug, 100),
                getGitHubOrgRepos(profile.id, org.slug, 100),
              ]);
              
              return {
                id: org.id,
                name: org.name,
                slug: org.slug,
                description: org.description,
                mission: org.description,
                avatar: org.avatar,
                coverImage: org.coverImage,
                location: org.location,
                website: org.website,
                xp: org.xp,
                topics: org.topics,
                role: membership.role === "admin" ? "Lead" : "Member",
                joinedAt: org.createdAt,
              };
            }
            return null;
          } catch {
            return null;
          }
        })
      );
      
      profileOrgs = userOrgs.filter((org): org is NonNullable<typeof org> => org !== null);
    } catch (error) {
      console.error("Failed to fetch GitHub data:", error);
    }
  }

  // Mark which GitHub repos are already published
  const publishedRepoIds = new Set(gitflowProjects.map(p => p.githubRepoId).filter(Boolean) as number[]);
  const reposWithPublishStatus = githubRepos.map(repo => ({
    ...repo,
    isPublished: publishedRepoIds.has(repo.id),
  }));

  // Use updated profile data after sync
  const displayProfile = profile;

  const profileData = {
    id: displayProfile.id,
    name: displayProfile.name,
    username: displayProfile.username,
    githubUsername: displayProfile.githubUsername,
    headline: displayProfile.headline ?? undefined,
    bio: githubProfile?.bio ?? undefined,
    location: displayProfile.location ?? undefined,
    avatar: displayProfile.avatar ?? undefined,
    coverImage: displayProfile.coverImage ?? undefined,
    xp: displayProfile.xp,
    level: displayProfile.level,
    skills: displayProfile.skills,
    language: displayProfile.language || "English",
    publicSlug: displayProfile.publicSlug ?? displayProfile.username,
    openToWork: displayProfile.openToWork,
    workMode: displayProfile.workMode ?? undefined,
    workLocation: displayProfile.workLocation ?? undefined,
    company: displayProfile.company ?? undefined,
    website: displayProfile.website ?? undefined,
    githubUrl: displayProfile.githubUrl ?? undefined,
    experiences: userExperiences.map((exp) => ({
      id: exp.id,
      company: exp.company,
      role: exp.role,
      startDate: exp.startDate,
      endDate: exp.endDate,
      isCurrent: exp.isCurrent,
      description: exp.description,
    })),
    projects: gitflowProjects,
    githubRepos: reposWithPublishStatus,
    teams: profileOrgs,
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
