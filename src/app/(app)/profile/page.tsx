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
        <div className="bg-panel rounded-none border border-border-muted p-4 sm:p-5 flex items-start justify-between">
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
            className="p-1.5 text-fg-muted hover:text-fg hover:bg-panel-hover rounded-none transition-colors cursor-pointer"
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
          className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted"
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
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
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
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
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
              className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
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
              className="w-full p-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none leading-relaxed placeholder:text-fg-subtle"
            />
            <p className="text-[11px] text-fg-subtle mt-1.5">
              Highlight the impact and technologies used in this position.
            </p>
          </div>

          {/* Section 4: Single Action Footer */}
          <div className="p-4 bg-canvas-inset/40 rounded-none flex items-center justify-between gap-3">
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
          <div className="flex items-center justify-between bg-panel rounded-none border border-border-muted p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-none bg-canvas-inset border border-border-muted flex items-center justify-center text-accent">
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
          <div className="rounded-none border border-border-muted bg-panel p-12 text-center">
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
              className="bg-panel rounded-none border border-border-muted p-5 relative group transition-colors hover:border-border"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-11 h-11 rounded-none bg-accent-emphasis/15 border border-accent/20 flex items-center justify-center text-accent">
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
                      className="p-1.5 rounded-none hover:bg-panel-hover text-fg-muted hover:text-accent transition-colors cursor-pointer"
                      title="Edit experience"
                      aria-label="Edit experience"
                    >
                      <Octicon name="pencil" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(exp.id)}
                      className="p-1.5 rounded-none hover:bg-danger-muted text-fg-muted hover:text-danger-fg transition-colors cursor-pointer"
                      title="Delete experience"
                      aria-label="Delete experience"
                    >
                      <Octicon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {deleteConfirmId === exp.id && (
                <div className="mt-4 pt-4 border-t border-border-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas-inset/80 p-3.5 rounded-none border border-danger/30">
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

const SUGGESTED_SKILLS = [
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Go",
  "Rust",
  "Docker",
  "Kubernetes",
  "GraphQL",
  "PostgreSQL",
  "Tailwind CSS",
];

function ProfileAboutTab({
  initialBio,
  initialSkills,
  isOwnProfile,
}: {
  initialBio: string;
  initialSkills: string[];
  isOwnProfile: boolean;
}) {
  const [bio, setBio] = useState(initialBio);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(initialBio);
  const [bioSavedNotice, setBioSavedNotice] = useState(false);

  const [skills, setSkills] = useState<string[]>(initialSkills);
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [skillsDraft, setSkillsDraft] = useState<string[]>(initialSkills);
  const [newSkill, setNewSkill] = useState("");
  const [skillsSavedNotice, setSkillsSavedNotice] = useState(false);

  const handleStartEditBio = () => {
    setBioDraft(bio);
    setIsEditingBio(true);
    setBioSavedNotice(false);
  };

  const handleCancelBio = () => {
    setBioDraft(bio);
    setIsEditingBio(false);
  };

  const handleSaveBio = () => {
    setBio(bioDraft.trim());
    setIsEditingBio(false);
    setBioSavedNotice(true);
    window.setTimeout(() => setBioSavedNotice(false), 2000);
  };

  const handleStartEditSkills = () => {
    setSkillsDraft(skills);
    setNewSkill("");
    setIsEditingSkills(true);
    setSkillsSavedNotice(false);
  };

  const handleCancelSkills = () => {
    setSkillsDraft(skills);
    setNewSkill("");
    setIsEditingSkills(false);
  };

  const handleSaveSkills = () => {
    setSkills(skillsDraft);
    setNewSkill("");
    setIsEditingSkills(false);
    setSkillsSavedNotice(true);
    window.setTimeout(() => setSkillsSavedNotice(false), 2000);
  };

  const handleAddSkill = (rawSkill?: string) => {
    const trimmed = (rawSkill ?? newSkill).trim();
    if (!trimmed) return;
    const exists = skillsDraft.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      if (!rawSkill) setNewSkill("");
      return;
    }
    setSkillsDraft((prev) => [...prev, trimmed]);
    if (!rawSkill) setNewSkill("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkillsDraft((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (s) => !skillsDraft.some((existing) => existing.toLowerCase() === s.toLowerCase())
  ).slice(0, 6);

  return (
    <div className="space-y-4">
      {/* About Card */}
      <div
        className={cn(
          "bg-panel rounded-none border transition-all duration-200 overflow-hidden",
          isEditingBio
            ? "border-accent/60 shadow-[0_0_0_1px_rgba(68,147,248,0.18)]"
            : "border-border-muted hover:border-border"
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3.5 border-b border-border-muted/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 shrink-0 rounded-none bg-canvas-inset border border-border-muted flex items-center justify-center text-accent">
              <Octicon name="person" className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-fg tracking-tight">About</h2>
                {bioSavedNotice && !isEditingBio && (
                  <span className="inline-flex items-center gap-1 rounded-none bg-success-muted border border-success-border px-2 py-0.5 text-[11px] font-medium text-success-fg">
                    <Octicon name="check" className="h-3 w-3" />
                    Saved
                  </span>
                )}
              </div>
              <p className="text-xs text-fg-subtle truncate">
                Summary, engineering focus &amp; background
              </p>
            </div>
          </div>

          {isOwnProfile && !isEditingBio && (
            <button
              type="button"
              onClick={handleStartEditBio}
              className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded-none border border-transparent text-fg-muted hover:border-border-muted hover:bg-panel-hover hover:text-accent transition-colors cursor-pointer"
              title="Edit about"
              aria-label="Edit about"
            >
              <Octicon name="pencil" className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="p-5">
          {isEditingBio ? (
            <div className="space-y-3">
              <textarea
                rows={4}
                autoFocus
                maxLength={600}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    handleCancelBio();
                  } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    handleSaveBio();
                  }
                }}
                placeholder="Write a concise summary about your work, technologies, and what you enjoy building..."
                className="w-full rounded-none border border-border-muted bg-canvas-inset px-3.5 py-3 text-sm text-fg leading-relaxed placeholder:text-fg-subtle outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-[11px] text-fg-subtle tabular-nums">
                  <span>{bioDraft.length}/600 characters</span>
                  <span aria-hidden="true">·</span>
                  <span>Esc to cancel · Ctrl+Enter to save</span>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleCancelBio}
                    className="h-8 px-3 text-xs"
                  >
                    <Octicon name="x" className="h-3.5 w-3.5 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleSaveBio}
                    className="h-8 px-3.5 text-xs font-medium"
                  >
                    <Octicon name="check" className="h-3.5 w-3.5 mr-1" />
                    Save
                  </Button>
                </div>
              </div>
            </div>
          ) : bio ? (
            <div className="border-l-2 border-accent/50 pl-4 py-0.5">
              <p className="text-sm text-fg/90 leading-7 whitespace-pre-line">{bio}</p>
            </div>
          ) : (
            <p className="text-sm text-fg-subtle italic">
              {isOwnProfile
                ? "No bio added yet. Click the pencil icon to share your story."
                : "This developer hasn't added a bio yet."}
            </p>
          )}
        </div>
      </div>

      {/* Skills Card */}
      <div
        className={cn(
          "bg-panel rounded-none border transition-all duration-200 overflow-hidden",
          isEditingSkills
            ? "border-accent/60 shadow-[0_0_0_1px_rgba(68,147,248,0.18)]"
            : "border-border-muted hover:border-border"
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3.5 border-b border-border-muted/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 shrink-0 rounded-none bg-canvas-inset border border-border-muted flex items-center justify-center text-accent">
              <Octicon name="tag" className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-fg tracking-tight">Skills</h2>
                <span className="inline-flex items-center rounded-none bg-canvas-inset border border-border-muted px-2 py-0.5 text-[11px] font-medium text-fg-muted tabular-nums">
                  {(isEditingSkills ? skillsDraft : skills).length}
                </span>
                {skillsSavedNotice && !isEditingSkills && (
                  <span className="inline-flex items-center gap-1 rounded-none bg-success-muted border border-success-border px-2 py-0.5 text-[11px] font-medium text-success-fg">
                    <Octicon name="check" className="h-3 w-3" />
                    Saved
                  </span>
                )}
              </div>
              <p className="text-xs text-fg-subtle truncate">
                Core technologies, languages &amp; tooling
              </p>
            </div>
          </div>

          {isOwnProfile && !isEditingSkills && (
            <button
              type="button"
              onClick={handleStartEditSkills}
              className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded-none border border-transparent text-fg-muted hover:border-border-muted hover:bg-panel-hover hover:text-accent transition-colors cursor-pointer"
              title="Edit skills"
              aria-label="Edit skills"
            >
              <Octicon name="pencil" className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="p-5">
          {isEditingSkills ? (
            <div className="space-y-4">
              {/* Editable chips */}
              <div className="min-h-[44px] rounded-none border border-border-muted bg-canvas-inset/60 p-3 flex flex-wrap gap-2">
                {skillsDraft.length > 0 ? (
                  skillsDraft.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-none border border-accent-border bg-accent-subtle px-2.5 py-1 text-xs font-medium text-accent transition-colors"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="rounded-none p-0.5 text-accent/80 hover:bg-accent/20 hover:text-fg transition-colors cursor-pointer"
                      >
                        <Octicon name="x" className="h-3 w-3" />
                      </button>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-fg-subtle italic self-center">
                    No skills selected yet. Add one below.
                  </span>
                )}
              </div>

              {/* Add skill input */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    } else if (e.key === "Escape") {
                      handleCancelSkills();
                    }
                  }}
                  placeholder="Add a skill (e.g. TypeScript, Docker, GraphQL)..."
                  className="flex-1 h-9 rounded-none border border-border-muted bg-canvas-inset px-3 text-xs text-fg placeholder:text-fg-subtle outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleAddSkill()}
                  disabled={!newSkill.trim()}
                  className="h-9 px-3.5 text-xs shrink-0"
                >
                  <Octicon name="plus" className="h-3.5 w-3.5 mr-1" />
                  Add
                </Button>
              </div>

              {/* Quick suggestions */}
              {availableSuggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-fg-subtle mr-1">
                    Suggestions:
                  </span>
                  {availableSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleAddSkill(suggestion)}
                      className="inline-flex items-center gap-1 rounded-none border border-border-muted bg-canvas-inset/40 px-2 py-0.5 text-[11px] text-fg-muted hover:border-accent/50 hover:text-accent hover:bg-accent-subtle/40 transition-colors cursor-pointer"
                    >
                      <Octicon name="plus" className="h-2.5 w-2.5" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-muted/70">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelSkills}
                  className="h-8 px-3 text-xs"
                >
                  <Octicon name="x" className="h-3.5 w-3.5 mr-1" />
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveSkills}
                  className="h-8 px-3.5 text-xs font-medium"
                >
                  <Octicon name="check" className="h-3.5 w-3.5 mr-1" />
                  Save
                </Button>
              </div>
            </div>
          ) : skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-none border border-border-muted bg-canvas-inset/70 px-3 py-1.5 text-xs font-medium text-fg/90 hover:border-accent/50 hover:bg-accent-subtle/30 hover:text-accent transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent/70" aria-hidden="true" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-fg-subtle italic">
              {isOwnProfile
                ? "No skills added yet. Click the pencil icon to showcase your stack."
                : "No skills listed yet."}
            </p>
          )}
        </div>
      </div>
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
