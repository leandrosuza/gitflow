"use client";

import { Suspense, useEffect, useState, useRef } from "react";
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
import {
  getLevelProgress,
  LEVEL_ORDER,
  LEVEL_THRESHOLDS,
  type DeveloperLevel,
} from "@/lib/levels";
import Link from "next/link";

type ProfileTab = "about" | "posts" | "experience" | "projects" | "activity" | "classification";

const PROFILE_LANGUAGES = [
  { code: "en", label: "English", native: "English (US)" },
  { code: "pt-BR", label: "Português (Brasil)", native: "Brazilian Portuguese" },
  { code: "es", label: "Español", native: "Spanish" },
  { code: "fr", label: "Français", native: "French" },
  { code: "de", label: "Deutsch", native: "German" },
  { code: "it", label: "Italiano", native: "Italian" },
  { code: "ja", label: "日本語", native: "Japanese" },
  { code: "zh-CN", label: "中文 (简体)", native: "Simplified Chinese" },
] as const;

const LEVEL_TONES: Record<DeveloperLevel, "default" | "attention" | "accent" | "success"> = {
  Aprendiz: "default",
  Junior: "attention",
  Pleno: "accent",
  Senior: "success",
};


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
  const [profileLanguage, setProfileLanguage] = useState("English");
  const [showLanguageListbox, setShowLanguageListbox] = useState(false);
  const languageCardRef = useRef<HTMLDivElement>(null);
  const [publicSlug, setPublicSlug] = useState(profile.username);
  const [editingPublicUrl, setEditingPublicUrl] = useState(false);
  const [publicUrlDraft, setPublicUrlDraft] = useState(profile.username);
  const [publicUrlError, setPublicUrlError] = useState<string | null>(null);
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [followedPageIds, setFollowedPageIds] = useState<string[]>([]);
  const levelInfo = getLevelProgress(profile.xp);

  useEffect(() => {
    if (!showLanguageListbox) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLanguageListbox(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (
        languageCardRef.current &&
        !languageCardRef.current.contains(e.target as Node)
      ) {
        setShowLanguageListbox(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [showLanguageListbox]);

  const handleSelectLanguage = (language: string) => {
    setProfileLanguage(language);
    setShowLanguageListbox(false);
  };

  const handleOpenPublicUrlEdit = () => {
    setPublicUrlDraft(publicSlug);
    setPublicUrlError(null);
    setEditingPublicUrl(true);
  };

  const handleSavePublicUrl = () => {
    const normalized = publicUrlDraft
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (normalized.length < 3) {
      setPublicUrlError("Use at least 3 letters, numbers, or hyphens.");
      return;
    }
    setPublicSlug(normalized);
    setPublicUrlError(null);
    setEditingPublicUrl(false);
  };

  const handleToggleConnect = (personId: string) => {
    setConnectedIds((prev) =>
      prev.includes(personId)
        ? prev.filter((id) => id !== personId)
        : [...prev, personId]
    );
  };

  const handleToggleFollowPage = (pageId: string) => {
    setFollowedPageIds((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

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

  const suggestedPages = [
    {
      id: "1",
      name: "React Developers",
      followers: "2.1M",
      avatar: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100&h=100&fit=crop",
    },
    {
      id: "2",
      name: "TypeScript",
      followers: "1.8M",
      avatar: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&h=100&fit=crop",
    },
  ];

  const displayedFollowers =
    profile.followers + (!isOwnProfile && isFollowing !== Boolean(profile.isFollowing) ? (isFollowing ? 1 : -1) : 0);

  return (
    <div className="min-h-screen bg-bg">
      {/* Main Container */}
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
          {/* Main Column (~70%) */}
          <div className="space-y-6">
            {/* Profile Header Card */}
            <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
              {/* Banner with geometric detail */}
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted">
                <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
                {isOwnProfile && (
                  <button
                    type="button"
                    className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-panel/90 backdrop-blur-sm rounded-none text-sm font-medium text-fg hover:bg-panel-hover transition-colors border border-border-muted cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="px-4 pb-5 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  {/* Avatar */}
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

                  {/* Info */}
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
                          <Link href="#" className="text-accent hover:underline">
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

                {/* CTAs */}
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

                {/* Open to Work Callout (owner only) */}
                {isOwnProfile && profile.openToWork && (
                  <div className="mt-4 p-4 rounded-none bg-accent-subtle border border-accent-border">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-fg">Open to work</p>
                        <p className="text-xs text-fg-muted mt-1">
                          Recruiters only · {profile.workMode} · {profile.workLocation}
                        </p>
                        <Link href="#" className="text-xs text-accent hover:underline mt-1 inline-block">
                          View details
                        </Link>
                      </div>
                      <button type="button" className="p-1 hover:bg-accent-subtle rounded-none cursor-pointer">
                        <Octicon name="pencil" className="h-4 w-4 text-fg-muted" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Analytics Card (owner only) */}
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
                <Link href="#" className="block text-center text-xs text-accent hover:underline mt-4">
                  Show all →
                </Link>
              </div>
            )}

            {/* Tabbed Profile Section */}
            <div>
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {[
                  { id: "about" as const, label: "About" },
                  { id: "posts" as const, label: "Posts" },
                  { id: "experience" as const, label: "Experience" },
                  { id: "projects" as const, label: "Projects" },
                  { id: "activity" as const, label: "Activity" },
                  { id: "classification" as const, label: "Classification" },
                ].map((tab) => (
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
                  <div className="space-y-4">
                    <div className="bg-panel rounded-none border border-border-muted p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-muted pb-4">
                        <div>
                          <h2 className="text-base font-semibold text-fg">
                            Developer Classification &amp; XP Progression
                          </h2>
                          <p className="text-xs text-fg-muted mt-0.5">
                            Track rank tiers, total earned XP, and progress milestones across the platform.
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none bg-canvas-inset border border-border-muted">
                          <span className="text-xs text-fg-muted">Current Rank:</span>
                          <Badge tone={LEVEL_TONES[levelInfo.level]} className="text-xs font-bold">
                            {levelInfo.level}
                          </Badge>
                        </div>
                      </div>

                      <div className="rounded-none border border-border-muted bg-canvas-inset/60 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-fg">
                            Progress to {levelInfo.nextLevel ?? "Max Rank"}
                          </span>
                          <span className="font-mono font-semibold text-accent tabular-nums">
                            {profile.xp.toLocaleString("en-US")} / {levelInfo.nextLevel ? (LEVEL_THRESHOLDS[levelInfo.nextLevel] ?? profile.xp).toLocaleString("en-US") : profile.xp.toLocaleString("en-US")} XP
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-none border border-border-muted bg-panel p-0.5">
                          <div
                            className="h-full rounded-none bg-success-fg transition-all duration-500 shadow-sm"
                            style={{ width: `${levelInfo.percentage}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs text-fg-muted">
                          <span className="tabular-nums">
                            {levelInfo.currentInTier.toLocaleString("en-US")} XP in current tier
                          </span>
                          <span className="tabular-nums">
                            {levelInfo.nextLevel ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP remaining` : "Maximum tier reached"}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Rank Tier Requirements
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {LEVEL_ORDER.map((tier) => {
                            const threshold = LEVEL_THRESHOLDS[tier];
                            const isCurrent = tier === levelInfo.level;
                            const isUnlocked = profile.xp >= threshold;

                            return (
                              <div
                                key={tier}
                                className={cn(
                                  "rounded-none border p-4 flex flex-col gap-2 transition-colors",
                                  isCurrent
                                    ? "border-accent bg-accent-subtle/30"
                                    : isUnlocked
                                    ? "border-border-muted bg-panel-hover/40"
                                    : "border-border-muted/50 bg-panel opacity-70"
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-fg flex items-center gap-2">
                                    {tier}
                                    {isCurrent && (
                                      <span className="rounded-none bg-accent text-white text-[10px] font-bold px-1.5 py-0.2 uppercase">
                                        Current
                                      </span>
                                    )}
                                  </span>
                                  <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                                    {threshold.toLocaleString("en-US")} XP+
                                  </span>
                                </div>
                                <p className="text-xs text-fg-muted leading-relaxed">
                                  {tier === "Aprendiz" && "Starting tier for new developers joining the GitFlow community."}
                                  {tier === "Junior" && "Unlocked at 1,000 XP. Active contributors participating in tasks and pull requests."}
                                  {tier === "Pleno" && "Unlocked at 5,000 XP. Experienced engineers reviewing code and collaborating across teams."}
                                  {tier === "Senior" && "Unlocked at 15,000+ XP. Core maintainers, architecture leads, and top contributors."}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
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
                      .filter((post) => (activeFilter === "media" ? Boolean(post.media) : true))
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
                                  <p className="text-sm font-semibold text-fg">{post.author}</p>
                                  <span className="text-xs text-fg-muted">· {post.timestamp}</span>
                                </div>
                                <p className="text-sm text-fg-muted mt-1 leading-relaxed">
                                  {post.content}
                                </p>
                              </div>
                              <button
                                type="button"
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
                                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border-muted cursor-pointer"
                                >
                                  <Octicon name="chevronLeft" className="h-4 w-4 text-fg" />
                                </button>
                                <button
                                  type="button"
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
                              <span onClick={(e) => e.stopPropagation()} className="text-fg-muted hover:text-accent cursor-pointer">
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

          {/* Right Sidebar (~30%) */}
          <div className="space-y-4">
            {/* Language Card */}
            <div
              ref={languageCardRef}
              className="relative bg-panel rounded-none border border-border-muted p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Profile language</h3>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => setShowLanguageListbox((open) => !open)}
                    aria-label="Edit profile language"
                    aria-haspopup="listbox"
                    aria-expanded={showLanguageListbox}
                    className={cn(
                      "p-1 hover:bg-panel-hover rounded-none transition-colors cursor-pointer",
                      showLanguageListbox
                        ? "bg-panel-hover text-fg"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-fg-muted mt-2">{profileLanguage}</p>

              {showLanguageListbox && (
                <div
                  role="listbox"
                  aria-label="Select profile language"
                  className="primer-scrollbar absolute -inset-x-[1px] top-full z-30 max-h-64 overflow-y-auto rounded-none border border-t-0 border-border-muted bg-panel shadow-xl divide-y divide-border-muted"
                >
                  {PROFILE_LANGUAGES.map((lang) => {
                    const selected = profileLanguage === lang.label;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => handleSelectLanguage(lang.label)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer",
                          selected
                            ? "bg-accent/10 text-fg"
                            : "bg-transparent text-fg-muted hover:bg-panel-hover hover:text-fg"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-fg">
                            {lang.label}
                          </p>
                          <p className="truncate text-[11px] text-fg-subtle">
                            {lang.native}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-none border",
                            selected
                              ? "border-accent bg-accent text-white"
                              : "border-border-muted bg-transparent"
                          )}
                        >
                          {selected && <Octicon name="check" className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Public Profile URL Card */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Public profile & URL</h3>
                {isOwnProfile && !editingPublicUrl && (
                  <button
                    type="button"
                    onClick={handleOpenPublicUrlEdit}
                    aria-label="Edit public profile URL"
                    className="p-1 hover:bg-panel-hover rounded-none text-fg-muted hover:text-fg transition-colors cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              {editingPublicUrl ? (
                <div className="mt-2 space-y-2">
                  <div
                    className={cn(
                      "flex h-9 items-center rounded-none border bg-canvas-inset focus-within:border-accent",
                      publicUrlError ? "border-danger-fg" : "border-border-muted"
                    )}
                  >
                    <span className="shrink-0 border-r border-border-muted px-2 font-mono text-[11px] text-fg-subtle">
                      gitflow.dev/in/
                    </span>
                    <input
                      type="text"
                      autoFocus
                      value={publicUrlDraft}
                      onChange={(e) => {
                        setPublicUrlError(null);
                        setPublicUrlDraft(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSavePublicUrl();
                        } else if (e.key === "Escape") {
                          setEditingPublicUrl(false);
                          setPublicUrlError(null);
                        }
                      }}
                      placeholder={profile.username}
                      className="min-w-0 flex-1 bg-transparent px-2 font-mono text-xs text-fg outline-none"
                    />
                  </div>
                  {publicUrlError && (
                    <p className="text-[11px] text-danger-fg">{publicUrlError}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPublicUrl(false);
                        setPublicUrlError(null);
                      }}
                      className="inline-flex h-7 items-center rounded-none border border-border px-2.5 text-[11px] font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePublicUrl}
                      className="inline-flex h-7 items-center rounded-none bg-accent-emphasis px-3 text-[11px] font-semibold text-white hover:bg-accent transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2 p-2 rounded-none border border-border-muted bg-canvas-inset">
                  <p className="text-xs font-mono text-fg-muted truncate">
                    gitflow.dev/in/{publicSlug}
                  </p>
                </div>
              )}
            </div>

            {/* People Also Viewed */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">People also viewed</h3>
              <div className="space-y-3">
                {suggestedConnections.slice(0, 2).map((person) => (
                  <Link
                    key={person.id}
                    href={`/profile?developer=${person.id}${nextFromQuery}`}
                    className="flex items-start gap-3 group cursor-pointer"
                  >
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className="h-12 w-12 rounded-full border border-border-muted object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                        {person.name}
                      </p>
                      <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                      <span className="text-xs text-fg-subtle">{person.degree}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* People You May Know */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">People you may know</h3>
              <div className="space-y-4">
                {suggestedConnections.map((person) => {
                  const isConnected = connectedIds.includes(person.id);
                  return (
                    <div key={person.id} className="flex items-start gap-3">
                      <Link href={`/profile?developer=${person.id}${nextFromQuery}`} className="shrink-0">
                        <img
                          src={person.avatar}
                          alt={person.name}
                          className="h-12 w-12 rounded-full border border-border-muted object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/profile?developer=${person.id}${nextFromQuery}`}
                          className="text-sm font-medium text-fg hover:text-accent transition-colors truncate block"
                        >
                          {person.name}
                        </Link>
                        <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                        <span className="text-xs text-fg-subtle">{person.degree}</span>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handleToggleConnect(person.id)}
                          aria-pressed={isConnected}
                          className={cn(
                            "mt-2 h-8 px-3 text-xs font-medium rounded-none w-full transition-colors",
                            isConnected && "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
                          )}
                        >
                          <Octicon name={isConnected ? "check" : "plus"} className="h-3 w-3 mr-1" />
                          {isConnected ? "Connected" : "Connect"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pages You May Like */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">Pages you may like</h3>
              <div className="space-y-3">
                {suggestedPages.map((page) => {
                  const isPageFollowed = followedPageIds.includes(page.id);
                  return (
                    <div key={page.id} className="flex items-start gap-3">
                      <img
                        src={page.avatar}
                        alt=""
                        className="h-12 w-12 rounded-none border border-border-muted object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                        <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handleToggleFollowPage(page.id)}
                          aria-pressed={isPageFollowed}
                          className={cn(
                            "mt-2 h-8 px-3 text-xs font-medium rounded-none w-full transition-colors",
                            isPageFollowed && "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
                          )}
                        >
                          {isPageFollowed && <Octicon name="check" className="h-3 w-3 mr-1" />}
                          {isPageFollowed ? "Following" : "Follow"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Promotional Banner */}
            <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
              <div className="relative h-48 bg-gradient-to-br from-accent-emphasis/25 via-done-emphasis/15 to-panel flex items-center justify-center">
                <div className="text-center px-4">
                  <Octicon name="briefcase" className="h-8 w-8 mx-auto mb-2 text-accent" />
                  <p className="text-sm font-semibold text-fg">Premium</p>
                  <p className="text-xs mt-1 text-fg-muted">Boost your profile today</p>
                </div>
              </div>
            </div>
          </div>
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
