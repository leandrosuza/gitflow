"use client";

import { useEffect, useRef, useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import type { DeveloperExperience } from "@/lib/developers";

type EditorMode = "list" | "create" | "edit";

export function ProfileExperienceTab({
  initialExperiences,
  isOwnProfile,
}: {
  initialExperiences: DeveloperExperience[];
  isOwnProfile: boolean;
}) {
  const [experiences, setExperiences] =
    useState<DeveloperExperience[]>(initialExperiences);
  const [editorMode, setEditorMode] = useState<EditorMode>("list");
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const tabTopRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const scrollToTop = () => {
    if (scrollTimerRef.current !== null) {
      clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = setTimeout(() => {
      scrollTimerRef.current = null;
      tabTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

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
    scrollToTop();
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
    scrollToTop();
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

        <form
          id="experience-form"
          onSubmit={handleSave}
          className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted"
        >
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
                  onChange={(e) =>
                    setFormState({ ...formState, role: e.target.value })
                  }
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
                  onChange={(e) =>
                    setFormState({ ...formState, company: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  The organization, startup, or open-source community.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <label className="block text-xs font-semibold text-fg mb-1.5">
              Employment period
            </label>
            <input
              type="text"
              placeholder="e.g. 2022 - Present or Jan 2021 - Mar 2023"
              value={formState.period}
              onChange={(e) =>
                setFormState({ ...formState, period: e.target.value })
              }
              className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle"
            />
            <p className="text-[11px] text-fg-subtle mt-1.5">
              Specify your dates of employment, or indicate if currently active.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <label className="block text-xs font-semibold text-fg mb-1.5">
              Description &amp; key accomplishments
            </label>
            <textarea
              rows={5}
              placeholder="Describe your core responsibilities, key features delivered, architecture decisions, and tech stack..."
              value={formState.description}
              onChange={(e) =>
                setFormState({ ...formState, description: e.target.value })
              }
              className="w-full p-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none leading-relaxed placeholder:text-fg-subtle"
            />
            <p className="text-[11px] text-fg-subtle mt-1.5">
              Highlight the impact and technologies used in this position.
            </p>
          </div>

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
              <p className="text-xs text-fg-muted">
                Showcase your career path, leadership roles, and company history.
              </p>
            </div>
          </div>
          <Button
            onClick={handleOpenNew}
            size="sm"
            variant="primary"
            className="h-9 px-3.5"
          >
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
          <p className="text-sm font-medium text-fg">
            No work experience listed yet.
          </p>
          <p className="text-xs text-fg-muted mt-1">
            {isOwnProfile
              ? "Click 'New Experience' to highlight your career background."
              : "This developer has not added experience details yet."}
          </p>
          {isOwnProfile && (
            <Button
              onClick={handleOpenNew}
              size="sm"
              variant="secondary"
              className="mt-4"
            >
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
                  <Octicon
                    name="trash"
                    className="h-4 w-4 text-danger-fg shrink-0"
                  />
                  <p className="text-xs font-medium text-fg">
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-fg">{exp.role}</span> at{" "}
                    {exp.company}?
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
