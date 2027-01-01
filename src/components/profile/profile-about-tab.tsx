"use client";

import { useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { GITHUB_LIMITS } from "@/lib/constants";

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

export function ProfileAboutTab({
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
  const [bioSavedNotice, triggerBioSaved] = useTimedFlag(2000);

  const [skills, setSkills] = useState<string[]>(initialSkills);
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [skillsDraft, setSkillsDraft] = useState<string[]>(initialSkills);
  const [newSkill, setNewSkill] = useState("");
  const [skillsSavedNotice, triggerSkillsSaved] = useTimedFlag(2000);

  const handleStartEditBio = () => {
    setBioDraft(bio);
    setIsEditingBio(true);
  };

  const handleCancelBio = () => {
    setBioDraft(bio);
    setIsEditingBio(false);
  };

  const handleSaveBio = () => {
    setBio(bioDraft.trim());
    setIsEditingBio(false);
    triggerBioSaved();
  };

  const handleStartEditSkills = () => {
    setSkillsDraft(skills);
    setNewSkill("");
    setIsEditingSkills(true);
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
    triggerSkillsSaved();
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
    (s) =>
      !skillsDraft.some((existing) => existing.toLowerCase() === s.toLowerCase())
  ).slice(0, 6);

  return (
    <div className="space-y-4">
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
                <h2 className="text-sm font-semibold text-fg tracking-tight">
                  About
                </h2>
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
                maxLength={GITHUB_LIMITS.BIO_MAX_LENGTH}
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
                  <span className={cn(
                    bioDraft.length > GITHUB_LIMITS.BIO_MAX_LENGTH && "text-accent"
                  )}>
                    {bioDraft.length}/{GITHUB_LIMITS.BIO_MAX_LENGTH} characters
                  </span>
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
              <p className="text-sm text-fg/90 leading-7 whitespace-pre-line">
                {bio}
              </p>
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
                <h2 className="text-sm font-semibold text-fg tracking-tight">
                  Skills
                </h2>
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
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-accent/70"
                    aria-hidden="true"
                  />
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
