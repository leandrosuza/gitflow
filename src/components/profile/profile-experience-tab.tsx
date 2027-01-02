"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DeveloperExperience } from "@/lib/developers";
import {
  PROFILE_LIMITS,
  formatExperiencePeriod,
  validateExperiencePayload,
} from "@/lib/profile-constants";

type EditorMode = "list" | "create" | "edit";

interface ExperienceFormState {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

const EMPTY_FORM_STATE: ExperienceFormState = {
  company: "",
  role: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
};

function sortExperiences(items: DeveloperExperience[]): DeveloperExperience[] {
  return [...items].sort((a, b) => {
    if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
    if (a.startDate !== b.startDate) return a.startDate < b.startDate ? 1 : -1;
    return 0;
  });
}

export function ProfileExperienceTab({
  initialExperiences,
  isOwnProfile,
}: {
  initialExperiences: DeveloperExperience[];
  isOwnProfile: boolean;
}) {
  const router = useRouter();
  const [experiences, setExperiences] = useState<DeveloperExperience[]>(
    sortExperiences(initialExperiences),
  );
  const [editorMode, setEditorMode] = useState<EditorMode>("list");
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const tabTopRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [formState, setFormState] =
    useState<ExperienceFormState>(EMPTY_FORM_STATE);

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

  const handleCloseEditor = () => {
    setEditorMode("list");
    setEditingExpId(null);
    setFormError(null);
    setFormState(EMPTY_FORM_STATE);
  };

  const handleOpenNew = () => {
    setFormState(EMPTY_FORM_STATE);
    setFormError(null);
    setListError(null);
    setEditingExpId(null);
    setEditorMode("create");
    scrollToTop();
  };

  const handleOpenEdit = (exp: DeveloperExperience) => {
    setFormState({
      company: exp.company,
      role: exp.role,
      startDate: exp.startDate,
      endDate: exp.isCurrent ? "" : (exp.endDate ?? ""),
      isCurrent: exp.isCurrent,
      description: exp.description,
    });
    setFormError(null);
    setListError(null);
    setEditingExpId(exp.id);
    setEditorMode("edit");
    scrollToTop();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const validation = validateExperiencePayload({
      company: formState.company,
      role: formState.role,
      startDate: formState.startDate,
      endDate: formState.isCurrent ? "" : formState.endDate,
      isCurrent: formState.isCurrent,
      description: formState.description,
    });

    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      const isCreate = editorMode === "create";
      const url = isCreate
        ? "/api/profile/experiences"
        : `/api/profile/experiences/${encodeURIComponent(editingExpId ?? "")}`;
      const method = isCreate ? "POST" : "PATCH";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.experience) {
        setFormError(
          typeof data.error === "string"
            ? data.error
            : "Failed to save experience.",
        );
        return;
      }

      const savedExp = data.experience as DeveloperExperience;
      setExperiences((prev) => {
        const next = isCreate
          ? [savedExp, ...prev]
          : prev.map((item) => (item.id === savedExp.id ? savedExp : item));
        return sortExperiences(next);
      });

      handleCloseEditor();
      router.refresh();
    } catch {
      setFormError("Failed to save experience. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    setListError(null);

    try {
      const response = await fetch(
        `/api/profile/experiences/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setListError(
          typeof data.error === "string"
            ? data.error
            : "Failed to delete experience.",
        );
        return;
      }
      setExperiences((prev) => prev.filter((exp) => exp.id !== id));
      setDeleteConfirmId(null);
      router.refresh();
    } catch {
      setListError("Failed to delete experience. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const isCreating = editorMode === "create";

  if (editorMode !== "list") {
    return (
      <div ref={tabTopRef} className="space-y-4">
        <div className="bg-panel rounded-none border border-border-muted p-4 sm:p-5 flex items-start justify-between">
          <div>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCloseEditor}
              className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-accent font-medium mb-1.5 cursor-pointer transition-colors disabled:opacity-50"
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
            disabled={isSaving}
            onClick={handleCloseEditor}
            className="p-1.5 text-fg-muted hover:text-fg hover:bg-panel-hover rounded-none transition-colors cursor-pointer disabled:opacity-50"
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
                <label
                  htmlFor="exp-role"
                  className="block text-xs font-semibold text-fg mb-1.5"
                >
                  Role / Job title <span className="text-accent">*</span>
                </label>
                <input
                  id="exp-role"
                  type="text"
                  required
                  maxLength={PROFILE_LIMITS.ROLE_MAX_LENGTH}
                  disabled={isSaving}
                  placeholder="e.g. Senior Full-Stack Engineer"
                  value={formState.role}
                  onChange={(e) => {
                    setFormError(null);
                    setFormState({ ...formState, role: e.target.value });
                  }}
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle disabled:opacity-50"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  Your primary title or engineering specialization.
                </p>
              </div>

              <div>
                <label
                  htmlFor="exp-company"
                  className="block text-xs font-semibold text-fg mb-1.5"
                >
                  Company / Organization <span className="text-accent">*</span>
                </label>
                <input
                  id="exp-company"
                  type="text"
                  required
                  maxLength={PROFILE_LIMITS.COMPANY_MAX_LENGTH}
                  disabled={isSaving}
                  placeholder="e.g. GitFlow Labs or Acme Corp"
                  value={formState.company}
                  onChange={(e) => {
                    setFormError(null);
                    setFormState({ ...formState, company: e.target.value });
                  }}
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors placeholder:text-fg-subtle disabled:opacity-50"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  The organization, startup, or open-source community.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="exp-start-date"
                  className="block text-xs font-semibold text-fg mb-1.5"
                >
                  Start date <span className="text-accent">*</span>
                </label>
                <input
                  id="exp-start-date"
                  type="date"
                  required
                  disabled={isSaving}
                  max={
                    !formState.isCurrent && formState.endDate
                      ? formState.endDate
                      : undefined
                  }
                  value={formState.startDate}
                  onChange={(e) => {
                    setFormError(null);
                    setFormState({ ...formState, startDate: e.target.value });
                  }}
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors [color-scheme:dark] disabled:opacity-50"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  When you started in this role.
                </p>
              </div>

              <div>
                <label
                  htmlFor="exp-end-date"
                  className="block text-xs font-semibold text-fg mb-1.5"
                >
                  End date{" "}
                  {!formState.isCurrent && (
                    <span className="text-accent">*</span>
                  )}
                </label>
                <input
                  id="exp-end-date"
                  type="date"
                  required={!formState.isCurrent}
                  disabled={isSaving || formState.isCurrent}
                  min={formState.startDate || undefined}
                  value={formState.isCurrent ? "" : formState.endDate}
                  onChange={(e) => {
                    setFormError(null);
                    setFormState({ ...formState, endDate: e.target.value });
                  }}
                  className="w-full h-9 px-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors [color-scheme:dark] disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <p className="text-[11px] text-fg-subtle mt-1.5">
                  {formState.isCurrent
                    ? "Disabled while this is your current role."
                    : "When you left this role."}
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-fg cursor-pointer select-none">
              <input
                type="checkbox"
                disabled={isSaving}
                checked={formState.isCurrent}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormError(null);
                  setFormState((prev) => ({
                    ...prev,
                    isCurrent: checked,
                    endDate: checked ? "" : prev.endDate,
                  }));
                }}
                className="h-4 w-4 rounded-none border border-border-muted bg-canvas-inset accent-accent cursor-pointer"
              />
              <span>I currently work here</span>
            </label>
          </div>

          <div className="p-5 sm:p-6">
            <label
              htmlFor="exp-description"
              className="block text-xs font-semibold text-fg mb-1.5"
            >
              Description &amp; key accomplishments
            </label>
            <textarea
              id="exp-description"
              rows={5}
              maxLength={PROFILE_LIMITS.DESCRIPTION_MAX_LENGTH}
              disabled={isSaving}
              placeholder="Describe your core responsibilities, key features delivered, architecture decisions, and tech stack..."
              value={formState.description}
              onChange={(e) => {
                setFormError(null);
                setFormState({ ...formState, description: e.target.value });
              }}
              className="w-full p-3 rounded-none border border-border-muted bg-canvas-inset text-sm text-fg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none leading-relaxed placeholder:text-fg-subtle disabled:opacity-50"
            />
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <p className="text-[11px] text-fg-subtle">
                Highlight the impact and technologies used in this position.
              </p>
              <span className="text-[11px] text-fg-subtle tabular-nums shrink-0">
                {formState.description.length}/{PROFILE_LIMITS.DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
          </div>

          {formError && (
            <div className="px-5 py-3 bg-danger-muted/30 text-xs text-danger-fg">
              {formError}
            </div>
          )}

          <div className="p-4 bg-canvas-inset/40 rounded-none flex items-center justify-between gap-3">
            <span className="text-xs text-fg-muted">
              Changes are saved directly to your profile.
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isSaving}
                onClick={handleCloseEditor}
                className="h-8 px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSaving}
                className="h-8 px-3.5 text-xs font-medium"
              >
                <Octicon
                  name={isSaving ? "sync" : "check"}
                  className={cn("h-3.5 w-3.5 mr-1.5", isSaving && "animate-spin")}
                />
                {isSaving
                  ? "Saving..."
                  : isCreating
                    ? "Add experience"
                    : "Save changes"}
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

      {listError && (
        <div className="bg-danger-muted/30 border border-danger/30 px-4 py-2.5 text-xs text-danger-fg rounded-none">
          {listError}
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
                  <span className="text-fg-muted flex items-center gap-1 tabular-nums">
                    <Octicon name="calendar" className="h-3.5 w-3.5" />
                    {formatExperiencePeriod(
                      exp.startDate,
                      exp.endDate,
                      exp.isCurrent,
                    )}
                  </span>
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
                    onClick={() => {
                      setListError(null);
                      setDeleteConfirmId(exp.id);
                    }}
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
                    disabled={deletingId === exp.id}
                    onClick={() => setDeleteConfirmId(null)}
                    className="h-8 px-3 text-xs"
                  >
                    <Octicon name="x" className="h-3.5 w-3.5 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={deletingId === exp.id}
                    className="h-8 px-3 text-xs bg-danger text-white hover:bg-danger/90"
                    onClick={() => handleDelete(exp.id)}
                  >
                    <Octicon
                      name={deletingId === exp.id ? "sync" : "trash"}
                      className={cn(
                        "h-3.5 w-3.5 mr-1",
                        deletingId === exp.id && "animate-spin",
                      )}
                    />
                    {deletingId === exp.id ? "Deleting..." : "Confirm Delete"}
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
