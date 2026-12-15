"use client";

import { Suspense, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DEVELOPER_PROFILES,
  findDeveloperProfile,
  OWN_PROFILE,
  type ProfileData,
  type DeveloperExperience,
} from "@/lib/developers";
import {
  getLevelProgress,
  LEVEL_ORDER,
  LEVEL_THRESHOLDS,
  type DeveloperLevel,
} from "@/lib/levels";
import Link from "next/link";

type ProfileTab = "about" | "posts" | "experience" | "projects" | "activity" | "classification";

const LEVEL_TONES: Record<DeveloperLevel, "default" | "attention" | "accent" | "success"> = {
  Aprendiz: "default",
  Junior: "attention",
  Pleno: "accent",
  Senior: "success",
};

type EditorMode = "list" | "create" | "edit";

function ProfileExperienceTab({
  initialExperiences,
  isOwnProfile,
}: {
  initialExperiences: DeveloperExperience[];
  isOwnProfile: boolean;
}) {
  const [experiences, setExperiences] = useState<DeveloperExperience[]>(initialExperiences);
  const [editorMode, setEditorMode] = useState<EditorMode>("list");
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const tabTopRef = useRef<HTMLDivElement>(null);

  const [formState, setFormState] = useState({
    company: "",
    role: "",
    period: "",
    description: "",
  });

  const handleOpenNew = () => {
    setFormState({
      company: "",
      role: "",
      period: "",
      description: "",
    });
    setEditingExpId(null);
    setEditorMode("create");
    setTimeout(() => {
      tabTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleOpenEdit = (exp: DeveloperExperience) => {
    setFormState({
      company: exp.company,
      role: exp.role,
      period: exp.period,
      description: exp.description,
    });
    setEditingExpId(exp.id);
    setEditorMode("edit");
    setTimeout(() => {
      tabTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.company.trim() || !formState.role.trim()) return;

    if (editorMode === "create") {
      const newExp: DeveloperExperience = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        company: formState.company.trim(),
        role: formState.role.trim(),
        period: formState.period.trim() || "Present",
        description: formState.description.trim(),
      };
      setExperiences((prev) => [newExp, ...prev]);
    } else if (editorMode === "edit" && editingExpId) {
      setExperiences((prev) =>
        prev.map((exp) =>
          exp.id === editingExpId
            ? {
                ...exp,
                company: formState.company.trim(),
                role: formState.role.trim(),
                period: formState.period.trim(),
                description: formState.description.trim(),
              }
            : exp
        )
      );
    }
    setEditorMode("list");
    setEditingExpId(null);
    setFormState({ company: "", role: "", period: "", description: "" });
  };

  const handleDelete = (id: string) => {
    setExperiences((prev) => prev.filter((exp) => exp.id !== id));
    setDeleteConfirmId(null);
  };

  const isCreating = editorMode === "create";

  if (editorMode !== "list") {
    return (
      <div ref={tabTopRef} className="space-y-4">
        {/* Flat Minimalist Header */}
        <div className="bg-panel rounded-lg border border-border-muted p-4 sm:p-5 flex items-start justify-between">
          <div>
            <button
              type="button"
              onClick={() => setEditorMode("list")}
              className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-accent font-medium mb-1.5 cursor-pointer transition-colors"
            >
              <Octicon name="arrowLeft" className="h-3.5 w-3.5" />
              Back to experiences
            </button>
            <h2 className="text-base font-bold text-fg">
              {isCreating ? "Add work experience" : "Edit work experience"}
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              {isCreating
                ? "Share your engineering roles, organizations, and project highlights on your profile."
                : "Update your employment timeline, job title, and key accomplishments."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditorMode("list")}
            className="p-1.5 text-fg-muted hover:text-fg hover:bg-panel-hover rounded-md transition-colors cursor-pointer"
            title="Cancel and close"
            aria-label="Cancel and close"
          >
            <Octicon name="x" className="h-4 w-4" />
          </button>
        </div>

        {/* Flat Minimalist Form */}
        <form
          id="experience-form"
          onSubmit={handleSave}
          className="bg-panel rounded-lg border border-border-muted divide-y divide-border-muted"
        >
          {/* Section 1: Role & Company */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-fg mb-1.5">
                  Role / Job title <span className="text-accent">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Full-Stack Engineer"
                  value={formState.role}
                  onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                  className="w-full h-9 px-3 rounded-md border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  Your primary title or engineering specialization.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg mb-1.5">
                  Company / Organization <span className="text-accent">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GitFlow Labs or Acme Corp"
                  value={formState.company}
                  onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                  className="w-full h-9 px-3 rounded-md border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  The organization, startup, or open-source community.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Timeline */}
          <div className="p-5 sm:p-6">
            <label className="block text-xs font-semibold text-fg mb-1.5">
              Employment period
            </label>
            <input
              type="text"
              placeholder="e.g. 2022 - Present or Jan 2021 - Mar 2023"
              value={formState.period}
              onChange={(e) => setFormState({ ...formState, period: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
            />
            <p className="text-[11px] text-fg-subtle mt-1.5">
              Specify your dates of employment, or indicate if currently active.
            </p>
          </div>

          {/* Section 3: Description */}
          <div className="p-5 sm:p-6">
            <label className="block text-xs font-semibold text-fg mb-1.5">
              Description &amp; key accomplishments
            </label>
            <textarea
              rows={5}
              placeholder="Describe your core responsibilities, key features delivered, architecture decisions, and tech stack..."
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              className="w-full p-3 rounded-md border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none leading-relaxed placeholder:text-fg-subtle"
            />
            <p className="text-[11px] text-fg-subtle mt-1.5">
              Highlight the impact and technologies used in this position.
            </p>
          </div>

          {/* Section 4: Single Action Footer */}
          <div className="p-4 bg-canvas-inset/40 rounded-b-lg flex items-center justify-between gap-3">
            <span className="text-xs text-fg-muted">
              Changes reflect on your profile immediately.
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setEditorMode("list")}
                className="h-8 px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="h-8 px-3.5 text-xs font-medium"
              >
                <Octicon name="check" className="h-3.5 w-3.5 mr-1.5" />
                {isCreating ? "Add experience" : "Save changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div ref={tabTopRef} className="space-y-4">
        {isOwnProfile && (
          <div className="flex items-center justify-between bg-panel rounded-lg border border-border-muted p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-canvas-inset border border-border-muted flex items-center justify-center text-accent">
                <Octicon name="briefcase" className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-fg">Work Experience</h3>
                <p className="text-xs text-fg-muted">Showcase your career path, leadership roles, and company history.</p>
              </div>
            </div>
            <Button onClick={handleOpenNew} size="sm" variant="primary" className="h-9 px-3.5">
              <Octicon name="plus" className="h-4 w-4 mr-1.5" />
              New Experience
            </Button>
          </div>
        )}

        {experiences.length === 0 ? (
          <div className="rounded-lg border border-border-muted bg-panel p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-canvas-inset border border-border-muted flex items-center justify-center mx-auto mb-3 text-fg-muted">
              <Octicon name="briefcase" className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-fg">No work experience listed yet.</p>
            <p className="text-xs text-fg-muted mt-1">
              {isOwnProfile ? "Click 'New Experience' to highlight your career background." : "This developer has not added experience details yet."}
            </p>
            {isOwnProfile && (
              <Button onClick={handleOpenNew} size="sm" variant="secondary" className="mt-4">
                <Octicon name="plus" className="h-4 w-4 mr-1.5" />
                Add Experience
              </Button>
            )}
          </div>
        ) : (
          experiences.map((exp) => (
            <div
              key={exp.id}
              className="bg-panel rounded-lg border border-border-muted p-5 relative group transition-colors hover:border-border"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-11 h-11 rounded-lg bg-accent-emphasis/15 border border-accent/20 flex items-center justify-center text-accent">
                  <Octicon name="briefcase" className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0 pr-16">
                  <h3 className="text-base font-semibold text-fg">{exp.role}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs">
                    <span className="text-sm text-accent font-medium flex items-center gap-1">
                      <Octicon name="organization" className="h-3.5 w-3.5" />
                      {exp.company}
                    </span>
                    {exp.period && (
                      <span className="text-fg-muted flex items-center gap-1">
                        <Octicon name="calendar" className="h-3.5 w-3.5" />
                        {exp.period}
                      </span>
                    )}
                  </div>
                  {exp.description && (
                    <p className="text-sm text-fg-muted mt-3 leading-relaxed whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}
                </div>

                {isOwnProfile && (
                  <div className="absolute top-4 right-4 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(exp)}
                      className="p-1.5 rounded-md hover:bg-panel-hover text-fg-muted hover:text-accent transition-colors cursor-pointer"
                      title="Edit experience"
                      aria-label="Edit experience"
                    >
                      <Octicon name="pencil" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(exp.id)}
                      className="p-1.5 rounded-md hover:bg-danger-muted text-fg-muted hover:text-danger-fg transition-colors cursor-pointer"
                      title="Delete experience"
                      aria-label="Delete experience"
                    >
                      <Octicon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {deleteConfirmId === exp.id && (
                <div className="mt-4 pt-4 border-t border-border-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas-inset/80 p-3.5 rounded-lg border border-danger/30">
                  <div className="flex items-center gap-2">
                    <Octicon name="trash" className="h-4 w-4 text-danger-fg shrink-0" />
                    <p className="text-xs font-medium text-fg">
                      Are you sure you want to delete <span className="font-bold text-fg">{exp.role}</span> at {exp.company}?
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setDeleteConfirmId(null)}
                      className="h-8 px-3 text-xs"
                    >
                      <Octicon name="x" className="h-3.5 w-3.5 mr-1" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      className="h-8 px-3 text-xs bg-danger text-white hover:bg-danger/90"
                      onClick={() => handleDelete(exp.id)}
                    >
                      <Octicon name="trash" className="h-3.5 w-3.5 mr-1" />
                      Confirm Delete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
  );
}

function ProfileView({
  profile,
  isOwnProfile,
  fromParam,
}: {
  profile: ProfileData;
  isOwnProfile: boolean;
  fromParam: string | null;
}) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("about");
  const [activeFilter, setActiveFilter] = useState<"all" | "media">("all");
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [isFollowing, setIsFollowing] = useState(Boolean(profile.isFollowing));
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
            <div className="bg-panel rounded-lg border border-border-muted overflow-hidden">
              {/* Banner with geometric detail */}
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted">
                <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
                {isOwnProfile && (
                  <button
                    type="button"
                    className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-panel/90 backdrop-blur-sm rounded-md text-sm font-medium text-fg hover:bg-panel-hover transition-colors border border-border-muted cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="px-6 pb-6 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  {/* Avatar */}
                  <div className="relative z-10 shrink-0 self-start -mt-16 sm:-mt-20">
                    <img
                      src={profile.avatar}
                      alt={profile.name}
                      className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel object-cover shadow-lg bg-panel"
                    />
                    <div className="absolute bottom-1 right-1 p-1.5 bg-panel rounded-full shadow-md cursor-pointer hover:bg-panel-hover border border-border-muted">
                      <Octicon name="link" className="h-4 w-4 text-fg-muted" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-xl sm:text-2xl font-bold text-fg">{profile.name}</h1>
                          <Badge tone="accent" className="text-xs">VERIFIED</Badge>
                          <Badge tone={LEVEL_TONES[levelInfo.level]} className="text-xs">
                            {levelInfo.level}
                          </Badge>
                        </div>
                        <p className="text-sm text-fg-muted mt-1">{profile.headline}</p>
                        <p className="text-xs text-fg-muted mt-1">
                          @{profile.username} · {profile.location} ·{" "}
                          <Link href="#" className="text-accent hover:underline">
                            Contact info
                          </Link>
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-fg font-semibold tabular-nums">
                            {displayedFollowers.toLocaleString("en-US")} followers
                          </span>
                          <span className="text-fg font-semibold tabular-nums">
                            {profile.connections.toLocaleString("en-US")}{" "}
                            {isOwnProfile ? "connections" : "following"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Octicon name="kebabHorizontal" className="h-5 w-5 text-fg-muted cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>



                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border-muted">
                  {isOwnProfile ? (
                    <>
                      <Button variant="primary" className="h-9 px-4 text-sm font-medium rounded-md">
                        <Octicon name="pencil" className="h-4 w-4 mr-2" />
                        Edit profile
                      </Button>
                      <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                        Add section
                      </Button>
                      <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                        Add custom button
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant={isFollowing ? "secondary" : "primary"}
                        onClick={() => setIsFollowing((prev) => !prev)}
                        className="h-9 px-4 text-sm font-medium rounded-md"
                      >
                        <Octicon name={isFollowing ? "check" : "plus"} className="h-4 w-4 mr-2" />
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                      <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                        <Octicon name="mail" className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button variant="secondary" className="h-9 px-4 text-sm font-medium rounded-md">
                        Connect
                      </Button>
                    </>
                  )}
                  <button
                    type="button"
                    className="p-2 hover:bg-panel-hover rounded-md text-fg-muted cursor-pointer"
                  >
                    <Octicon name="kebabHorizontal" className="h-5 w-5" />
                  </button>
                </div>

                {/* Open to Work Callout (owner only) */}
                {isOwnProfile && profile.openToWork && (
                  <div className="mt-4 p-4 rounded-lg bg-accent-subtle border border-accent-border">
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
                      <button type="button" className="p-1 hover:bg-accent-subtle rounded cursor-pointer">
                        <Octicon name="pencil" className="h-4 w-4 text-fg-muted" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Analytics Card (owner only) */}
            {isOwnProfile && (
              <div className="bg-panel rounded-lg border border-border-muted p-4">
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
                    <div className="bg-panel rounded-lg border border-border-muted p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-muted pb-4">
                        <div>
                          <h2 className="text-base font-semibold text-fg">
                            Developer Classification &amp; XP Progression
                          </h2>
                          <p className="text-xs text-fg-muted mt-0.5">
                            Track rank tiers, total earned XP, and progress milestones across the platform.
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-canvas-inset border border-border-muted">
                          <span className="text-xs text-fg-muted">Current Rank:</span>
                          <Badge tone={LEVEL_TONES[levelInfo.level]} className="text-xs font-bold">
                            {levelInfo.level}
                          </Badge>
                        </div>
                      </div>

                      <div className="rounded-lg border border-border-muted bg-canvas-inset/60 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-fg">
                            Progress to {levelInfo.nextLevel ?? "Max Rank"}
                          </span>
                          <span className="font-mono font-semibold text-accent tabular-nums">
                            {profile.xp.toLocaleString("en-US")} / {levelInfo.nextLevel ? (LEVEL_THRESHOLDS[levelInfo.nextLevel] ?? profile.xp).toLocaleString("en-US") : profile.xp.toLocaleString("en-US")} XP
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full border border-border-muted bg-panel p-0.5">
                          <div
                            className="h-full rounded-full bg-success-fg transition-all duration-500 shadow-sm"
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
                                  "rounded-lg border p-4 flex flex-col gap-2 transition-colors",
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
                                      <span className="rounded bg-accent text-white text-[10px] font-bold px-1.5 py-0.2 uppercase">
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
                  <div className="space-y-4">
                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-3">About</h2>
                      <p className="text-sm text-fg-muted leading-relaxed">{profile.bio}</p>
                    </div>

                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-3">Skills</h2>
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <Badge key={skill} tone="default" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="bg-panel rounded-lg border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-4">Statistics</h2>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {profile.repositories}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Repositories</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {displayedFollowers.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Followers</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {profile.connections.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">
                            {isOwnProfile ? "Connections" : "Following"}
                          </p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-panel-hover border border-border-muted">
                          <div className="text-2xl font-bold text-accent tabular-nums">
                            {profile.xp.toLocaleString("en-US")}
                          </div>
                          <p className="text-xs text-fg-muted mt-1">Total XP</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "posts" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-lg border border-border-muted p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveFilter("all")}
                          className={cn(
                            "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer",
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
                            "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer",
                            activeFilter === "media"
                              ? "bg-accent-emphasis text-white"
                              : "text-fg-muted hover:bg-panel-hover hover:text-fg"
                          )}
                        >
                          Media
                        </button>
                      </div>
                      {isOwnProfile && (
                        <Button variant="primary" size="sm" className="rounded-md">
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
                          <Link
                            key={post.id}
                            href={post.projectId ? `/projects/${post.projectId}` : "#"}
                            className="block bg-panel rounded-lg border border-border-muted p-4 hover:border-border-emphasis transition-colors cursor-pointer"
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
                                onClick={(e) => e.preventDefault()}
                                className="p-1.5 hover:bg-panel-hover rounded-md text-fg-muted cursor-pointer"
                              >
                                <Octicon name="kebabHorizontal" className="h-4 w-4" />
                              </button>
                            </div>

                            {post.media && (
                              <div className="mt-4 relative">
                                <div className="relative aspect-video max-h-48 w-full rounded-lg overflow-hidden border border-border-muted">
                                  <img
                                    src={post.media.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-canvas-inset/85 border border-border-muted rounded-full text-xs text-fg">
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
                                  e.preventDefault();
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
                                onClick={(e) => e.preventDefault()}
                                className="flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-accent transition-colors cursor-pointer"
                              >
                                <Octicon name="reply" className="h-4 w-4" />
                                Share
                              </button>
                              <button
                                type="button"
                                onClick={(e) => e.preventDefault()}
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
                          </Link>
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
                        className="block bg-panel rounded-lg border border-border-muted p-5 hover:border-border-emphasis transition-colors cursor-pointer"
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
                        className="bg-panel rounded-lg border border-border-muted p-4"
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
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Profile language</h3>
                {isOwnProfile && (
                  <button type="button" className="p-1 hover:bg-panel-hover rounded text-fg-muted cursor-pointer">
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-fg-muted mt-2">English</p>
            </div>

            {/* Public Profile URL Card */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">Public profile & URL</h3>
                {isOwnProfile && (
                  <button type="button" className="p-1 hover:bg-panel-hover rounded text-fg-muted cursor-pointer">
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-2 p-2 rounded border border-border-muted bg-canvas-inset">
                <p className="text-xs text-fg-muted truncate">gitflow.dev/in/{profile.username}</p>
              </div>
            </div>

            {/* People Also Viewed */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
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
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">People you may know</h3>
              <div className="space-y-4">
                {suggestedConnections.map((person) => (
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
                      <Button variant="secondary" className="mt-2 h-8 px-3 text-xs font-medium rounded-md w-full">
                        <Octicon name="plus" className="h-3 w-3 mr-1" />
                        Connect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pages You May Like */}
            <div className="bg-panel rounded-lg border border-border-muted p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">Pages you may like</h3>
              <div className="space-y-3">
                {suggestedPages.map((page) => (
                  <div key={page.id} className="flex items-start gap-3">
                    <img
                      src={page.avatar}
                      alt=""
                      className="h-12 w-12 rounded-lg border border-border-muted object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                      <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                      <Button variant="secondary" className="mt-2 h-8 px-3 text-xs font-medium rounded-md w-full">
                        Follow
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Promotional Banner */}
            <div className="bg-panel rounded-lg border border-border-muted overflow-hidden">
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
