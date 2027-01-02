"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BackButton,
  getBackLabelForPath,
  safeLocalBackPath,
} from "@/components/ui/back-button";
import { cn } from "@/lib/utils";
import { ProfileExperienceTab } from "@/components/profile/profile-experience-tab";
import { ProfileAboutTab } from "@/components/profile/profile-about-tab";
import { ProfileClassificationTab } from "@/components/profile/profile-classification-tab";
import { ProfileSidebar } from "@/components/profile/profile-sidebar";
import { getLevelProgress, type DeveloperLevel } from "@/lib/levels";
import { publishGitHubRepo } from "@/lib/actions/profile";
import type { DeveloperExperience } from "@/lib/developers";

type ProfileTab =
  | "about"
  | "experience"
  | "projects"
  | "classification"
  | "team";

const LEVEL_TONES: Record<DeveloperLevel, "default" | "attention" | "accent" | "success"> = {
  Aprendiz: "default",
  Junior: "attention",
  Pleno: "accent",
  Senior: "success",
};

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "team", label: "Organization" },
  { id: "classification", label: "Classification" },
];

const SUGGESTED_PAGES = [
  {
    id: "1",
    name: "React Developers",
    followers: "2.1M",
    avatar:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100&h=100&fit=crop",
  },
  {
    id: "2",
    name: "TypeScript",
    followers: "1.8M",
    avatar:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&h=100&fit=crop",
  },
];

interface ProfileViewProps {
  profile: {
    id: string;
    name: string;
    username: string;
    githubUsername?: string | null;
    headline?: string;
    bio?: string;
    location?: string;
    avatar?: string;
    coverImage?: string;
    xp: number;
    level: DeveloperLevel;
    skills?: string[];
    language?: string;
    publicSlug?: string;
    openToWork?: boolean;
    workMode?: string;
    workLocation?: string;
    company?: string;
    website?: string;
    githubUrl?: string;
    experiences: DeveloperExperience[];
    projects: any[];
    teams?: Array<{
      id: string;
      name: string;
      slug: string;
      description: string;
      mission: string;
      avatar?: string | null;
      coverImage?: string | null;
      location?: string | null;
      website?: string | null;
      xp: number;
      topics: string[];
      role: string;
      joinedAt: Date;
    }>;
    githubRepos?: Array<{
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      language: string | null;
      html_url: string;
      stargazers_count: number;
      forks_count: number;
      open_issues_count: number;
      updated_at: string;
      isPublished: boolean;
    }>;
  };
  isOwnProfile: boolean;
  fromParam: string | null;
}

export function ProfileView({
  profile,
  isOwnProfile,
  fromParam,
}: ProfileViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>("about");
  const [publishingRepoId, setPublishingRepoId] = useState<number | null>(null);
  const [githubData, setGithubData] = useState<{ followers: number; following: number; repos: number } | null>(null);
  const [isGithubDataLoading, setIsGithubDataLoading] = useState(false);
  const [isFollowingOnGitHub, setIsFollowingOnGitHub] = useState<boolean | null>(null);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [userOrganizations, setUserOrganizations] = useState<any[]>(profile.teams || []);

  const levelInfo = getLevelProgress(profile.xp);

  // Fetch GitHub data on mount
  useEffect(() => {
    if (profile.githubUsername) {
      console.log("[ProfileView] Fetching GitHub data on mount for:", profile.githubUsername);
      setIsGithubDataLoading(true);
      
      // Fetch user data via server API to avoid rate limiting
      fetch(`/api/github/user/${profile.githubUsername}`)
        .then(res => res.json())
        .then(data => {
          console.log("[ProfileView] GitHub data received on mount:", {
            followers: data.followers,
            following: data.following,
            repos: data.public_repos,
          });
          setGithubData({
            followers: data.followers,
            following: data.following,
            repos: data.public_repos,
          });
          setIsGithubDataLoading(false);
        })
        .catch(err => {
          console.error("[ProfileView] Failed to fetch GitHub data on mount:", err);
          setIsGithubDataLoading(false);
        });

      // Check if following using the POST endpoint
      fetch(`/api/github/user/${profile.githubUsername}`, {
        method: "POST",
      })
        .then(res => res.json())
        .then(data => {
          console.log("[ProfileView] Following status:", data.isFollowing);
          setIsFollowingOnGitHub(data.isFollowing);
        })
        .catch(err => {
          console.error("[ProfileView] Failed to check following status:", err);
          setIsFollowingOnGitHub(false);
        });
    }
  }, [profile.githubUsername]);

  // Fetch user organizations on mount
  useEffect(() => {
    console.log("[ProfileView] Fetching organizations for user:", profile.id);
    fetch(`/api/user/${profile.id}/organizations`)
      .then(res => res.json())
      .then(data => {
        console.log("[ProfileView] Organizations received:", data.organizations);
        setUserOrganizations(data.organizations || []);
      })
      .catch(err => {
        console.error("[ProfileView] Failed to fetch organizations:", err);
      });
  }, [profile.id]);

  const handleFollowOnGitHub = async () => {
    if (!profile.githubUsername) return;

    setIsFollowLoading(true);
    console.log("[ProfileView] Follow on GitHub clicked for:", profile.githubUsername);

    try {
      const response = await fetch("/api/github/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUsername: profile.githubUsername }),
      });

      const result = await response.json();
      console.log("[ProfileView] Follow API result:", result);

      if (result.success) {
        console.log("[ProfileView] Follow successful");
        
        // Update button state immediately
        setIsFollowingOnGitHub(true);
        
        // Increment followers count locally (GitHub may have delay)
        setGithubData(prev => prev ? { ...prev, followers: prev.followers + 1 } : null);
        
        // Don't refresh from API - next page load will get updated data
      } else {
        console.error("[ProfileView] Follow failed:", result.error);
        alert("Failed to follow on GitHub. Please check your GitHub permissions.");
      }
    } catch (error) {
      console.error("[ProfileView] Failed to follow on GitHub:", error);
      alert("Failed to follow on GitHub");
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleUnfollowOnGitHub = async () => {
    if (!profile.githubUsername) return;

    setIsFollowLoading(true);
    console.log("[ProfileView] Unfollow on GitHub clicked for:", profile.githubUsername);

    try {
      const response = await fetch("/api/github/follow", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUsername: profile.githubUsername }),
      });

      const result = await response.json();
      console.log("[ProfileView] Unfollow API result:", result);

      if (result.success) {
        console.log("[ProfileView] Unfollow successful");
        
        // Update button state immediately
        setIsFollowingOnGitHub(false);
        
        // Decrement followers count locally (GitHub may have delay)
        setGithubData(prev => prev ? { ...prev, followers: Math.max(0, prev.followers - 1) } : null);
        
        // Don't refresh from API - next page load will get updated data
      } else {
        console.error("[ProfileView] Unfollow failed:", result.error);
        alert("Failed to unfollow on GitHub. Please check your GitHub permissions.");
      }
    } catch (error) {
      console.error("[ProfileView] Failed to unfollow on GitHub:", error);
      alert("Failed to unfollow on GitHub");
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handlePublishRepo = async (repoId: number, repoData: any) => {
    setPublishingRepoId(repoId);
    try {
      const result = await publishGitHubRepo(repoId, repoData);
      if (result.error) {
        alert(result.error);
      } else {
        // Refresh the page to show updated status
        router.refresh();
      }
    } catch (error) {
      alert("Failed to publish repository");
    } finally {
      setPublishingRepoId(null);
    }
  };

  const safeFromPath =
    fromParam === "profile" ? "/profile" : safeLocalBackPath(fromParam);
  const backLink = safeFromPath
    ? {
        href: safeFromPath,
        label:
          fromParam === "profile"
            ? "Back to My Profile"
            : getBackLabelForPath(safeFromPath, "Back"),
      }
    : { href: "/developers", label: "Back to Developers" };

  const nextFromQuery = isOwnProfile
    ? "&from=profile"
    : fromParam
      ? `&from=${encodeURIComponent(fromParam)}`
      : "";

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {!isOwnProfile && (
          <div className="mb-4">
            <BackButton
              fallbackHref={backLink.href}
              fallbackLabel={backLink.label}
            />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted bg-border-muted">
                {profile.coverImage ? (
                  <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-accent/20 to-accent/5" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
                {isOwnProfile && (
                  <button
                    type="button"
                    aria-label="Edit cover image"
                    className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-panel/90 backdrop-blur-sm rounded-none text-sm font-medium text-fg hover:bg-panel-hover transition-colors border border-border-muted cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="px-4 pb-5 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  <div className="relative z-10 shrink-0 self-start -mt-14 sm:-mt-20">
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel object-cover shadow-lg bg-panel"
                      />
                    ) : (
                      <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel bg-panel flex items-center justify-center">
                        <span className="text-2xl font-bold text-fg-muted">
                          {profile.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      aria-label="Copy profile link"
                      className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center bg-panel rounded-full shadow-md cursor-pointer hover:bg-panel-hover border border-border-muted transition-colors"
                    >
                      <Octicon name="link" className="h-3.5 w-3.5 text-fg-muted" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-xl sm:text-2xl font-bold text-fg break-words">
                            {profile.name}
                          </h1>
                          <Badge tone="accent" className="text-[11px] shrink-0">
                            VERIFIED
                          </Badge>
                          <Badge
                            tone={LEVEL_TONES[levelInfo.level]}
                            className="text-[11px] shrink-0"
                          >
                            {levelInfo.level}
                          </Badge>
                        </div>

                        <p className="text-sm text-fg-muted mt-1 leading-relaxed">
                          {profile.headline || "Developer"}
                        </p>

                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-fg-muted mt-1.5">
                          <span>@{profile.username}</span>
                          {profile.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{profile.location}</span>
                            </>
                          )}
                          {profile.company && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{profile.company}</span>
                            </>
                          )}
                          {profile.githubUrl && (
                            <>
                              <span aria-hidden="true">·</span>
                              <Link href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                                GitHub
                              </Link>
                            </>
                          )}
                          {profile.website && (
                            <>
                              <span aria-hidden="true">·</span>
                              <Link href={profile.website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                                Website
                              </Link>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <Link href="/settings/account" className="text-accent hover:underline">
                            Contact info
                          </Link>
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs sm:text-sm">
                          {isGithubDataLoading ? (
                            <>
                              <div className="h-4 w-16 bg-border-muted rounded animate-pulse" />
                              <div className="h-4 w-16 bg-border-muted rounded animate-pulse" />
                              <div className="h-4 w-16 bg-border-muted rounded animate-pulse" />
                            </>
                          ) : (
                            <>
                              {githubData && githubData.following !== undefined && (
                                <span className="text-fg font-semibold tabular-nums">
                                  {githubData.following.toLocaleString("en-US")}{" "}
                                  <span className="font-normal text-fg-muted">following</span>
                                </span>
                              )}
                              {githubData && githubData.repos !== undefined && githubData.repos > 0 && (
                                <span className="text-fg font-semibold tabular-nums">
                                  {githubData.repos.toLocaleString("en-US")}{" "}
                                  <span className="font-normal text-fg-muted">repos</span>
                                </span>
                              )}
                              {githubData && githubData.followers !== undefined && (
                                <span className="text-fg font-semibold tabular-nums">
                                  {githubData.followers.toLocaleString("en-US")}{" "}
                                  <span className="font-normal text-fg-muted">GitHub followers</span>
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label="More options"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors cursor-pointer"
                      >
                        <Octicon name="kebabHorizontal" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-border-muted">
                  {isOwnProfile ? (
                    <>
                      <Link
                        href="/settings/profile"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap inline-flex items-center justify-center bg-accent-emphasis text-white hover:bg-accent transition-colors cursor-pointer"
                      >
                        <Octicon name="pencil" className="h-3.5 w-3.5 shrink-0" />
                        Edit profile
                      </Link>
                    </>
                  ) : (
                    <>
                      <Button
                        key={`follow-btn-${isFollowingOnGitHub}`}
                        variant={isFollowingOnGitHub ? "secondary" : "primary"}
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                        onClick={isFollowingOnGitHub ? handleUnfollowOnGitHub : handleFollowOnGitHub}
                        disabled={isFollowLoading}
                      >
                        {isFollowLoading ? (
                          <>
                            <Octicon name="sync" className="h-3.5 w-3.5 shrink-0 animate-spin" />
                            Loading...
                          </>
                        ) : isFollowingOnGitHub ? (
                          <>
                            <Octicon name="check" className="h-3.5 w-3.5 shrink-0" />
                            Following
                          </>
                        ) : (
                          <>
                            <Octicon name="plus" className="h-3.5 w-3.5 shrink-0" />
                            Follow
                          </>
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon name="mail" className="h-3.5 w-3.5 shrink-0" />
                        Message
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {PROFILE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-b-2",
                      activeTab === tab.id
                        ? "text-accent border-accent"
                        : "text-fg-muted border-transparent hover:text-fg hover:border-border"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === "classification" && (
                  <ProfileClassificationTab
                    xp={profile.xp}
                    levelInfo={levelInfo}
                    levelTones={LEVEL_TONES}
                  />
                )}

                {activeTab === "about" && (
                  <ProfileAboutTab
                    key={profile.id}
                    initialSkills={profile.skills || []}
                    initialBio={profile.bio || ""}
                    isOwnProfile={isOwnProfile}
                  />
                )}

                {activeTab === "experience" && (
                  <ProfileExperienceTab
                    key={profile.id}
                    initialExperiences={profile.experiences}
                    isOwnProfile={isOwnProfile}
                  />
                )}

                {activeTab === "projects" && (
                  <div className="space-y-6">
                    {/* GitFlow Projects */}
                    <div>
                      <h3 className="text-sm font-semibold text-fg mb-3">GitFlow Projects</h3>
                      {profile.projects.length === 0 ? (
                        <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
                          <p className="text-sm text-fg-muted">No projects published to GitFlow yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {profile.projects.map((project) => (
                            <Link
                              key={project.id}
                              href={`/projects/${project.id}`}
                              className="block bg-panel rounded-none border border-border-muted p-5 hover:border-border-emphasis transition-colors cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-base font-semibold text-fg truncate">
                                    {project.name}
                                  </h3>
                                  <p className="text-sm text-fg-muted mt-1 line-clamp-2">
                                    {project.description}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-fg-muted">
                                    <span className="flex items-center gap-1 tabular-nums">
                                      <Octicon name="star" className="h-4 w-4" />
                                      {project.stars.toLocaleString("en-US")}
                                    </span>
                                    <span className="flex items-center gap-1 tabular-nums">
                                      <Octicon name="repoForked" className="h-4 w-4" />
                                      {project.forks.toLocaleString("en-US")}
                                    </span>
                                    <Badge tone="accent" className="text-xs">
                                      {project.language}
                                    </Badge>
                                  </div>
                                </div>
                                <Octicon
                                  name="arrowLeft"
                                  className="h-5 w-5 text-fg-muted rotate-180 shrink-0"
                                />
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* GitHub Repos (only for own profile) */}
                    {isOwnProfile && profile.githubRepos && profile.githubRepos.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-fg mb-3">GitHub Repositories</h3>
                        <div className="space-y-3">
                          {profile.githubRepos.map((repo) => (
                            <div
                              key={repo.id}
                              className="bg-panel rounded-none border border-border-muted p-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <Link
                                      href={repo.html_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-sm font-semibold text-fg hover:text-accent truncate"
                                    >
                                      {repo.name}
                                    </Link>
                                    {repo.isPublished && (
                                      <Badge tone="success" className="text-xs">Published</Badge>
                                    )}
                                  </div>
                                  {repo.description && (
                                    <p className="text-xs text-fg-muted mt-1 line-clamp-2">
                                      {repo.description}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-fg-muted">
                                    {repo.language && (
                                      <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-accent" />
                                        {repo.language}
                                      </span>
                                    )}
                                    <span className="flex items-center gap-1 tabular-nums">
                                      <Octicon name="star" className="h-3 w-3" />
                                      {repo.stargazers_count}
                                    </span>
                                    <span className="flex items-center gap-1 tabular-nums">
                                      <Octicon name="repoForked" className="h-3 w-3" />
                                      {repo.forks_count}
                                    </span>
                                  </div>
                                </div>
                                {!repo.isPublished && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    className="shrink-0 text-xs"
                                    onClick={() => handlePublishRepo(repo.id, repo)}
                                    disabled={publishingRepoId === repo.id}
                                  >
                                    {publishingRepoId === repo.id ? "Publishing..." : "Publish to GitFlow"}
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "team" && (
                  <div className="space-y-6">
                    {userOrganizations && userOrganizations.length > 0 ? (
                      <div className="space-y-4">
                        {userOrganizations.map((team) => (
                          <Link
                            key={team.id}
                            href={`/organizations/${encodeURIComponent(team.slug)}${nextFromQuery ? `?${nextFromQuery.slice(1)}` : ""}`}
                            className="block bg-panel rounded-none border border-border-muted p-5 hover:border-border-emphasis transition-colors"
                          >
                            <div className="flex items-start gap-4">
                              {team.avatar ? (
                                <img
                                  src={team.avatar}
                                  alt={team.name}
                                  className="h-16 w-16 rounded-lg object-cover border border-border-muted"
                                />
                              ) : (
                                <div className="h-16 w-16 rounded-lg bg-border-muted flex items-center justify-center">
                                  <Octicon name="organization" className="h-8 w-8 text-fg-muted" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-semibold text-fg hover:text-accent transition-colors">
                                    {team.name}
                                  </h3>
                                  <Badge tone="accent" className="text-xs">{team.role}</Badge>
                                </div>
                                <p className="text-sm text-fg-muted mt-1 line-clamp-2">
                                  {team.description}
                                </p>
                                <p className="text-xs text-fg-muted mt-2">
                                  <span className="font-medium">Mission:</span> {team.mission}
                                </p>
                                {team.topics && team.topics.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mt-3">
                                    {team.topics.map((topic) => (
                                      <Badge key={topic} tone="default" className="text-xs">
                                        {topic}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
                        <Octicon name="organization" className="h-12 w-12 text-fg-muted mx-auto mb-3" />
                        <p className="text-sm text-fg-muted">Sem organização</p>
                        {isOwnProfile && (
                          <>
                            <p className="text-xs text-fg-subtle mt-2">
                              Você ainda não faz parte de nenhuma organização
                            </p>
                            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                              <Link
                                href="/organizations/new"
                                className="inline-flex h-8 items-center justify-center rounded-none border border-accent bg-accent-emphasis px-3 text-xs font-semibold text-white hover:bg-accent transition-colors"
                              >
                                New Organization
                              </Link>
                              <Link
                                href="/organizations"
                                className="inline-flex h-8 items-center justify-center rounded-none border border-border-muted bg-canvas-inset px-3 text-xs font-medium text-fg hover:bg-panel-hover transition-colors"
                              >
                                Browse Organizations
                              </Link>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <ProfileSidebar
            key={profile.id}
            username={profile.username}
            initialLanguage={profile.language || "English"}
            initialPublicSlug={profile.publicSlug || profile.username}
            isOwnProfile={isOwnProfile}
            nextFromQuery={nextFromQuery}
            suggestedPages={SUGGESTED_PAGES}
          />
        </div>
      </div>
    </div>
  );
}
