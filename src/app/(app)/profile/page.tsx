"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DEVELOPER_PROFILES,
  findDeveloperProfile,
  OWN_PROFILE,
  type ProfileData,
} from "@/lib/developers";
import { ProfileExperienceTab } from "@/components/profile/profile-experience-tab";
import { ProfileAboutTab } from "@/components/profile/profile-about-tab";
import { ProfileClassificationTab } from "@/components/profile/profile-classification-tab";
import { ProfileSidebar } from "@/components/profile/profile-sidebar";
import { getLevelProgress, type DeveloperLevel } from "@/lib/levels";

type ProfileTab =
  | "about"
  | "posts"
  | "experience"
  | "projects"
  | "activity"
  | "classification";

const LEVEL_TONES: Record<DeveloperLevel, "default" | "attention" | "accent" | "success"> = {
  Aprendiz: "default",
  Junior: "attention",
  Pleno: "accent",
  Senior: "success",
};

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "posts", label: "Posts" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "activity", label: "Activity" },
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

function ProfileView({
  profile,
  isOwnProfile,
  fromParam,
}: {
  profile: ProfileData;
  isOwnProfile: boolean;
  fromParam: string | null;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>("about");
  const [activeFilter, setActiveFilter] = useState<"all" | "media">("all");
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [isFollowing, setIsFollowing] = useState(Boolean(profile.isFollowing));
  const [isProfileConnected, setIsProfileConnected] = useState(false);

  const levelInfo = getLevelProgress(profile.xp);

  const backLink =
    fromParam === "profile"
      ? { href: "/profile", label: "Back to My Profile" }
      : fromParam && fromParam.startsWith("/teams/")
        ? { href: fromParam, label: "Back to Team" }
        : fromParam && fromParam.startsWith("/tasks/")
          ? { href: fromParam, label: "Back to Task" }
          : { href: "/developers", label: "Back to Developers" };

  const nextFromQuery = isOwnProfile
    ? "&from=profile"
    : fromParam
      ? `&from=${encodeURIComponent(fromParam)}`
      : "";

  const suggestedConnections = DEVELOPER_PROFILES.filter(
    (dev) => dev.username !== profile.username
  )
    .slice(0, 3)
    .map((dev, index) => ({
      id: dev.id,
      username: dev.username,
      name: dev.name,
      avatar: dev.avatar,
      headline: dev.headline,
      degree: index === 0 ? "2nd" : index === 1 ? "3rd" : "1st",
    }));

  const displayedFollowers =
    profile.followers +
    (!isOwnProfile && isFollowing !== Boolean(profile.isFollowing)
      ? isFollowing
        ? 1
        : -1
      : 0);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {!isOwnProfile && (
          <div className="mb-4">
            <Link
              href={backLink.href}
              className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-accent transition-colors cursor-pointer"
            >
              <Octicon name="arrowLeft" className="h-4 w-4" />
              {backLink.label}
            </Link>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted">
                <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />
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
                    <img
                      src={profile.avatar}
                      alt={profile.name}
                      className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel object-cover shadow-lg bg-panel"
                    />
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
                          {profile.headline}
                        </p>

                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-fg-muted mt-1.5">
                          <span>@{profile.username}</span>
                          <span aria-hidden="true">·</span>
                          <span>{profile.location}</span>
                          <span aria-hidden="true">·</span>
                          <Link href="/settings/account" className="text-accent hover:underline">
                            Contact info
                          </Link>
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs sm:text-sm">
                          <span className="text-fg font-semibold tabular-nums">
                            {displayedFollowers.toLocaleString("en-US")}{" "}
                            <span className="font-normal text-fg-muted">followers</span>
                          </span>
                          <span className="text-fg font-semibold tabular-nums">
                            {profile.connections.toLocaleString("en-US")}{" "}
                            <span className="font-normal text-fg-muted">
                              {isOwnProfile ? "connections" : "following"}
                            </span>
                          </span>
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
                      <Button
                        variant="primary"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon name="pencil" className="h-3.5 w-3.5 shrink-0" />
                        Edit profile
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon name="plus" className="h-3.5 w-3.5 shrink-0" />
                        Add section
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon name="link" className="h-3.5 w-3.5 shrink-0" />
                        Add custom button
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant={isFollowing ? "secondary" : "primary"}
                        onClick={() => setIsFollowing((prev) => !prev)}
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon
                          name={isFollowing ? "check" : "plus"}
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                      >
                        <Octicon name="mail" className="h-3.5 w-3.5 shrink-0" />
                        Message
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setIsProfileConnected((prev) => !prev)}
                        aria-pressed={isProfileConnected}
                        className={cn(
                          "h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap transition-colors",
                          isProfileConnected &&
                            "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
                        )}
                      >
                        <Octicon
                          name={isProfileConnected ? "check" : "plus"}
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        {isProfileConnected ? "Connected" : "Connect"}
                      </Button>
                    </>
                  )}
                </div>

                {isOwnProfile && profile.openToWork && (
                  <div className="mt-4 p-4 rounded-none bg-accent-subtle border border-accent-border">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-fg">Open to work</p>
                        <p className="text-xs text-fg-muted mt-1">
                          Recruiters only · {profile.workMode} · {profile.workLocation}
                        </p>
                        <Link
                          href="/jobs"
                          className="text-xs text-accent hover:underline mt-1 inline-block"
                        >
                          View details
                        </Link>
                      </div>
                      <button
                        type="button"
                        aria-label="Edit open to work preferences"
                        className="p-1 hover:bg-accent-subtle rounded-none cursor-pointer"
                      >
                        <Octicon name="pencil" className="h-4 w-4 text-fg-muted" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {isOwnProfile && (
              <div className="bg-panel rounded-none border border-border-muted p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-fg">Analytics</h3>
                  <span className="text-xs text-fg-muted flex items-center gap-1">
                    <Octicon name="eye" className="h-3 w-3" />
                    Private to you
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">142</p>
                    <p className="text-xs text-fg-muted">Profile views</p>
                    <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">89</p>
                    <p className="text-xs text-fg-muted">Search appearances</p>
                    <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">23</p>
                    <p className="text-xs text-fg-muted">Posts</p>
                    <p className="text-[10px] text-fg-subtle">Past 28 days</p>
                  </div>
                </div>

                <Link
                  href="/feed"
                  className="block text-center text-xs text-accent hover:underline mt-4"
                >
                  Show all →
                </Link>
              </div>
            )}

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
                    initialBio={profile.bio}
                    initialSkills={profile.skills}
                    isOwnProfile={isOwnProfile}
                  />
                )}

                {activeTab === "posts" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-none border border-border-muted p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveFilter("all")}
                          className={cn(
                            "px-3.5 py-1.5 text-xs font-semibold rounded-none transition-colors cursor-pointer",
                            activeFilter === "all"
                              ? "bg-accent-emphasis text-white"
                              : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                          )}
                        >
                          All posts
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveFilter("media")}
                          className={cn(
                            "px-3.5 py-1.5 text-xs font-semibold rounded-none transition-colors cursor-pointer",
                            activeFilter === "media"
                              ? "bg-accent-emphasis text-white"
                              : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                          )}
                        >
                          Media
                        </button>
                      </div>

                      {isOwnProfile && (
                        <Button variant="primary" size="sm" className="rounded-none">
                          <Octicon name="plus" className="h-4 w-4 mr-1.5" />
                          Create post
                        </Button>
                      )}
                    </div>

                    {profile.posts
                      .filter((post) =>
                        activeFilter === "media" ? Boolean(post.media) : true
                      )
                      .map((post) => {
                        const isLiked = likedPostIds.includes(post.id);
                        const displayLikes = post.likes + (isLiked ? 1 : 0);

                        return (
                          <article
                            key={post.id}
                            onClick={() => {
                              if (post.projectId) {
                                router.push(`/projects/${post.projectId}`);
                              }
                            }}
                            className={cn(
                              "block bg-panel rounded-none border border-border-muted p-4 hover:border-border-emphasis transition-colors",
                              post.projectId && "cursor-pointer"
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={post.authorAvatar}
                                alt={post.author}
                                className="h-11 w-11 rounded-full border border-border-muted object-cover"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-semibold text-fg">
                                    {post.author}
                                  </p>
                                  <span className="text-xs text-fg-muted">
                                    · {post.timestamp}
                                  </span>
                                </div>
                                <p className="text-sm text-fg-muted mt-1 leading-relaxed">
                                  {post.content}
                                </p>
                              </div>
                              <button
                                type="button"
                                aria-label="Post options"
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                                className="p-1.5 hover:bg-panel-hover rounded-none text-fg-muted cursor-pointer"
                              >
                                <Octicon name="kebabHorizontal" className="h-4 w-4" />
                              </button>
                            </div>

                            {post.media && (
                              <div className="mt-4 relative">
                                <div className="relative aspect-video max-h-48 w-full rounded-none overflow-hidden border border-border-muted">
                                  <img
                                    src={post.media.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-canvas-inset/85 border border-border-muted rounded-none text-xs text-fg">
                                    {post.media.current} / {post.media.total}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  aria-label="Previous image"
                                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border-muted cursor-pointer"
                                >
                                  <Octicon name="chevronLeft" className="h-4 w-4 text-fg" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Next image"
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border-muted cursor-pointer"
                                >
                                  <Octicon name="chevronRight" className="h-4 w-4 text-fg" />
                                </button>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-border-muted">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLikedPostIds((prev) =>
                                    prev.includes(post.id)
                                      ? prev.filter((id) => id !== post.id)
                                      : [...prev, post.id]
                                  );
                                }}
                                className={cn(
                                  "flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer",
                                  isLiked ? "text-accent" : "text-fg-muted hover:text-accent"
                                )}
                              >
                                <Octicon name="thumbsup" className="h-4 w-4" />
                                Like
                              </button>

                              {post.projectId ? (
                                <Link
                                  href={`/projects/${post.projectId}#comments`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors"
                                >
                                  <Octicon name="comment" className="h-4 w-4" />
                                  Comment
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                                >
                                  <Octicon name="comment" className="h-4 w-4" />
                                  Comment
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="reply" className="h-4 w-4" />
                                Share
                              </button>

                              <button
                                type="button"
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="send" className="h-4 w-4" />
                                Send
                              </button>
                            </div>

                            <div className="flex items-center justify-between mt-3 text-xs text-fg-muted">
                              <span>
                                <span className="font-semibold text-fg tabular-nums">
                                  {displayLikes}
                                </span>{" "}
                                likes ·{" "}
                                <span className="font-semibold text-fg tabular-nums">
                                  {post.comments}
                                </span>{" "}
                                comments
                              </span>
                              <span
                                onClick={(e) => e.stopPropagation()}
                                className="text-fg-muted hover:text-accent cursor-pointer"
                              >
                                {post.impressions} impressions
                              </span>
                            </div>
                          </article>
                        );
                      })}
                  </div>
                )}

                {activeTab === "experience" && (
                  <ProfileExperienceTab
                    key={profile.username}
                    initialExperiences={profile.experience}
                    isOwnProfile={isOwnProfile}
                  />
                )}

                {activeTab === "projects" && (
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

                {activeTab === "activity" && (
                  <div className="space-y-3">
                    {profile.activity.map((item, index) => (
                      <div
                        key={index}
                        className="bg-panel rounded-none border border-border-muted p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="shrink-0 mt-0.5">
                            {item.type === "commit" && (
                              <Octicon name="gitCommit" className="h-5 w-5 text-success-fg" />
                            )}
                            {item.type === "pr" && (
                              <Octicon name="gitPullRequest" className="h-5 w-5 text-accent" />
                            )}
                            {item.type === "star" && (
                              <Octicon name="star" className="h-5 w-5 text-attention" />
                            )}
                            {item.type === "fork" && (
                              <Octicon name="repoForked" className="h-5 w-5 text-fg-muted" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-fg">{item.message}</p>
                            <p className="text-xs text-fg-muted mt-1">
                              in {item.repo} · {item.time}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <ProfileSidebar
            key={profile.username}
            username={profile.username}
            isOwnProfile={isOwnProfile}
            nextFromQuery={nextFromQuery}
            suggestedConnections={suggestedConnections}
            suggestedPages={SUGGESTED_PAGES}
          />
        </div>
      </div>
    </div>
  );
}

function ProfilePageContent() {
  const searchParams = useSearchParams();
  const developerParam = searchParams.get("developer");
  const fromParam = searchParams.get("from");
  const developerProfile = findDeveloperProfile(developerParam);
  const profile = developerProfile ?? OWN_PROFILE;
  const isOwnProfile = !developerProfile;

  return (
    <ProfileView
      key={`${developerParam ?? "me"}-${fromParam ?? ""}`}
      profile={profile}
      isOwnProfile={isOwnProfile}
      fromParam={fromParam}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <ProfilePageContent />
    </Suspense>
  );
}
