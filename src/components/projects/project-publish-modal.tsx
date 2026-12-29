"use client";

import type { Dispatch, FormEvent, RefObject, SetStateAction } from "react";
import { createPortal } from "react-dom";
import { Octicon } from "@/components/ui/octicon";
import { VSCodePreviewCard } from "@/components/projects/vscode-preview-card";
import { cn } from "@/lib/utils";
import {
  MATRIX_DELAYS_MS,
  PROJECT_CATEGORY_LABELS,
  PUBLISH_STAGES,
  WIZARD_STEPS,
  type ProjectModalForm,
  type ProjectModalState,
} from "@/lib/projects";

interface ProjectPublishModalProps {
  projectModal: ProjectModalState;
  modalForm: ProjectModalForm;
  setModalForm: Dispatch<SetStateAction<ProjectModalForm>>;
  wizardStep: number;
  wizardDirection: "next" | "prev";
  stepError: string | null;
  setStepError: Dispatch<SetStateAction<string | null>>;
  publishPhase: "idle" | "publishing" | "success";
  publishProgress: number;
  modalScrollRef: RefObject<HTMLDivElement | null>;
  onGoToStep: (target: number) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function ProjectPublishModal({
  projectModal,
  modalForm,
  setModalForm,
  wizardStep,
  wizardDirection,
  stepError,
  setStepError,
  publishPhase,
  publishProgress,
  modalScrollRef,
  onGoToStep,
  onClose,
  onSubmit,
}: ProjectPublishModalProps) {
  if (typeof document === "undefined") return null;

  const activeName =
    modalForm.name.trim() ||
    (projectModal.mode === "edit"
      ? projectModal.project.name
      : projectModal.repo.name);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeName}
      className="fixed inset-0 z-[100] h-dvh w-screen overflow-hidden bg-bg"
    >
      <form
        id="project-fullscreen-form"
        onSubmit={onSubmit}
        className="relative h-full w-full"
      >
        {/* Fixed Modal Navbar */}
        <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-center border-b border-border-muted bg-panel px-6">
          <h2 className="max-w-3xl truncate text-base font-semibold text-fg">
            {activeName}
          </h2>
        </header>

        {/* Scrollable Centered Wizard */}
        <div
          ref={modalScrollRef}
          className="primer-scrollbar absolute inset-x-0 top-16 bottom-16 flex flex-col overflow-y-auto px-6 py-8"
        >
          <div className="mx-auto my-auto flex w-full max-w-3xl flex-col gap-6">
            {publishPhase !== "idle" ? (
              <div
                key="publish-progress-view"
                className="animate-step-next mx-auto w-full max-w-xl border border-border-muted bg-panel p-8 space-y-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {publishPhase === "success" ? (
                      <div className="animate-publish-check flex h-12 w-12 shrink-0 items-center justify-center rounded-none border border-success-fg/50 bg-success-muted text-success-fg">
                        <Octicon name="check" className="h-6 w-6" />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="grid h-12 w-12 shrink-0 grid-cols-3 gap-1 border border-border-muted bg-canvas-inset p-1.5"
                      >
                        {MATRIX_DELAYS_MS.map((delay, idx) => (
                          <span
                            key={idx}
                            className="animate-publish-tile block rounded-none bg-accent"
                            style={{ animationDelay: `${delay}ms` }}
                          />
                        ))}
                      </div>
                    )}

                    <div>
                      <h3 className="text-base font-semibold text-fg">
                        {publishPhase === "success"
                          ? projectModal.mode === "edit"
                            ? "Alterações salvas"
                            : "Projeto publicado"
                          : projectModal.mode === "edit"
                            ? "Salvando alterações..."
                            : "Publicando projeto..."}
                      </h3>
                      <p className="mt-0.5 text-xs text-fg-muted">
                        {publishPhase === "success"
                          ? projectModal.mode === "edit"
                            ? "Your updates are now live on GitFlow."
                            : "Your repository is now live on GitFlow."
                          : `${activeName} · ${modalForm.branch.trim() || "main"}`}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "font-mono text-2xl font-semibold tabular-nums",
                      publishPhase === "success" ? "text-success-fg" : "text-fg"
                    )}
                  >
                    {String(publishProgress).padStart(2, "0")}%
                  </span>
                </div>

                <div className="relative h-1.5 w-full overflow-hidden rounded-none border border-border-muted bg-canvas-inset">
                  <div
                    className={cn(
                      "relative h-full overflow-hidden rounded-none transition-colors duration-300",
                      publishPhase === "success"
                        ? "bg-success-fg"
                        : "bg-accent-emphasis"
                    )}
                    style={{ width: `${publishProgress}%` }}
                  >
                    {publishPhase === "publishing" && (
                      <span
                        aria-hidden="true"
                        className="animate-publish-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      />
                    )}
                  </div>
                </div>

                <ul className="divide-y divide-border-muted border border-border-muted bg-canvas-inset">
                  {PUBLISH_STAGES[projectModal.mode].map((stage, idx, list) => {
                    const nextThreshold = list[idx + 1]?.threshold ?? 101;
                    const isDone =
                      publishPhase === "success" ||
                      publishProgress >= nextThreshold;
                    const isActive =
                      publishPhase === "publishing" &&
                      !isDone &&
                      publishProgress >= stage.threshold;

                    return (
                      <li
                        key={stage.label}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex h-4 w-4 shrink-0 items-center justify-center rounded-none border transition-colors duration-200",
                              isDone
                                ? "border-success-fg bg-success-fg text-white"
                                : isActive
                                  ? "border-accent bg-accent/20"
                                  : "border-border-muted bg-transparent"
                            )}
                          >
                            {isDone ? (
                              <Octicon name="check" className="h-3 w-3" />
                            ) : isActive ? (
                              <span className="h-1.5 w-1.5 rounded-none bg-accent animate-pulse" />
                            ) : null}
                          </span>
                          <span
                            className={cn(
                              "transition-colors duration-200",
                              isDone
                                ? "text-fg"
                                : isActive
                                  ? "font-medium text-fg"
                                  : "text-fg-subtle"
                            )}
                          >
                            {stage.label}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "font-mono text-[10px] uppercase tracking-wider",
                            isDone
                              ? "text-success-fg"
                              : isActive
                                ? "text-accent"
                                : "text-fg-subtle"
                          )}
                        >
                          {isDone ? "Done" : isActive ? "Running" : "Queued"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <>
                {/* Centered Dash Stepper */}
                <nav
                  aria-label="Publication steps"
                  className="flex flex-col items-center gap-3 pb-2"
                >
                  <div className="flex items-center justify-center gap-2.5">
                    {WIZARD_STEPS.map((step, index) => {
                      const isActive = index === wizardStep;
                      const isCompleted = index < wizardStep;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => onGoToStep(index)}
                          aria-current={isActive ? "step" : undefined}
                          aria-label={`Step ${index + 1}: ${step.label}`}
                          title={step.label}
                          className="group flex h-6 items-center cursor-pointer"
                        >
                          <span
                            className={cn(
                              "block h-1 rounded-none transition-all duration-300 ease-out",
                              isActive
                                ? "w-14 bg-accent"
                                : isCompleted
                                  ? "w-10 bg-accent-emphasis group-hover:bg-accent"
                                  : "w-10 bg-border-muted group-hover:bg-border-emphasis"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-fg-muted">
                    <span className="font-mono text-fg-subtle">
                      {String(wizardStep + 1).padStart(2, "0")} /{" "}
                      {String(WIZARD_STEPS.length).padStart(2, "0")}
                    </span>
                    <span className="text-border-emphasis">·</span>
                    <span className="text-fg">
                      {WIZARD_STEPS[wizardStep].label}
                    </span>
                  </div>
                </nav>

                {/* Step 1: General Information */}
                {wizardStep === 0 && (
                  <div
                    key="step-general"
                    className={cn(
                      "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                      wizardDirection === "next"
                        ? "animate-step-next"
                        : "animate-step-prev"
                    )}
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-fg">
                        General information
                      </h3>
                      <p className="mt-0.5 text-xs text-fg-muted">
                        Core details displayed on the project card and repository page.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Project name
                        </label>
                        <input
                          type="text"
                          required
                          value={modalForm.name}
                          onChange={(e) => {
                            setStepError(null);
                            setModalForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }));
                          }}
                          placeholder="my-project"
                          className={cn(
                            "h-10 w-full rounded-none border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent",
                            stepError ? "border-danger-fg" : "border-border"
                          )}
                        />
                        {stepError && (
                          <p className="mt-1.5 text-xs text-danger-fg">
                            {stepError}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Deployment URL
                        </label>
                        <input
                          type="text"
                          value={modalForm.deploymentUrl}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              deploymentUrl: e.target.value,
                            }))
                          }
                          placeholder="gitflow.dev/owner/project"
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                        Description
                      </label>
                      <textarea
                        rows={4}
                        value={modalForm.description}
                        onChange={(e) =>
                          setModalForm((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Short summary of what this project does..."
                        className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Repository & Stack */}
                {wizardStep === 1 && (
                  <div
                    key="step-stack"
                    className={cn(
                      "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                      wizardDirection === "next"
                        ? "animate-step-next"
                        : "animate-step-prev"
                    )}
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-fg">
                        Repository & stack
                      </h3>
                      <p className="mt-0.5 text-xs text-fg-muted">
                        Mockup repository metadata synced with GitHub.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Primary language
                        </label>
                        <input
                          type="text"
                          value={modalForm.language}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              language: e.target.value,
                            }))
                          }
                          placeholder="TypeScript"
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Default branch
                        </label>
                        <input
                          type="text"
                          value={modalForm.branch}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              branch: e.target.value,
                            }))
                          }
                          placeholder="main"
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 font-mono text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          License
                        </label>
                        <select
                          value={modalForm.license}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              license: e.target.value,
                            }))
                          }
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
                        >
                          <option value="MIT">MIT</option>
                          <option value="Apache-2.0">Apache-2.0</option>
                          <option value="GPL-3.0">GPL-3.0</option>
                          <option value="BSD-3-Clause">BSD-3-Clause</option>
                          <option value="Proprietary">Proprietary</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Category
                        </label>
                        <select
                          value={modalForm.projectType}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              projectType: e.target.value,
                            }))
                          }
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
                        >
                          <option value="web">Web Application</option>
                          <option value="mobile">Mobile App</option>
                          <option value="api">API / Backend</option>
                          <option value="library">Library / SDK</option>
                          <option value="cli">CLI Tool</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Visibility
                        </label>
                        <div className="grid h-10 grid-cols-2 rounded-none border border-border bg-canvas-inset">
                          {(["public", "private"] as const).map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() =>
                                setModalForm((prev) => ({
                                  ...prev,
                                  visibility: option,
                                }))
                              }
                              className={cn(
                                "rounded-none text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                                modalForm.visibility === option
                                  ? "bg-accent-emphasis text-white"
                                  : "text-fg-muted hover:text-fg"
                              )}
                            >
                              {option === "public" ? "Public" : "Private"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {modalForm.visibility === "private" && (
                      <div className="border-t border-border-muted pt-4">
                        <div className="max-w-xs">
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Project value (private)
                          </label>
                          <div className="flex h-10 rounded-none border border-border bg-canvas-inset focus-within:border-accent">
                            <span className="flex items-center border-r border-border px-3 font-mono text-xs text-fg-muted">
                              R$
                            </span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={modalForm.price}
                              onChange={(e) =>
                                setModalForm((prev) => ({
                                  ...prev,
                                  price: e.target.value,
                                }))
                              }
                              placeholder="149.00"
                              className="w-full bg-transparent px-3 font-mono text-sm text-fg placeholder:text-fg-subtle outline-none"
                            />
                          </div>
                          <p className="mt-1.5 text-[11px] text-fg-subtle">
                            Set a price to grant full repository access beyond preview files.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 3: VS Code File Tree & Preview Selector */}
                <div
                  className={cn(
                    wizardStep === 2
                      ? wizardDirection === "next"
                        ? "animate-step-next"
                        : "animate-step-prev"
                      : "hidden"
                  )}
                >
                  <VSCodePreviewCard
                    projectName={activeName}
                    language={modalForm.language}
                    branch={modalForm.branch}
                    visiblePaths={modalForm.previewFiles}
                    hiddenLines={modalForm.hiddenLines}
                    onVisiblePathsChange={(paths) =>
                      setModalForm((prev) => ({ ...prev, previewFiles: paths }))
                    }
                    onHiddenLinesChange={(hiddenLines) =>
                      setModalForm((prev) => ({ ...prev, hiddenLines }))
                    }
                  />
                </div>

                {/* Step 4: Presentation & Release Notes */}
                {wizardStep === 3 && (
                  <div
                    key="step-presentation"
                    className={cn(
                      "border border-border-muted bg-panel p-6 sm:p-8 space-y-5",
                      wizardDirection === "next"
                        ? "animate-step-next"
                        : "animate-step-prev"
                    )}
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-fg">
                        Presentation & release notes
                      </h3>
                      <p className="mt-0.5 text-xs text-fg-muted">
                        Optional visual cover, discovery tags, and initial release notes.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Website preview URL{" "}
                          <span className="font-normal normal-case tracking-normal text-fg-subtle">
                            (optional)
                          </span>
                        </label>
                        <input
                          type="url"
                          value={modalForm.previewUrl}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              previewUrl: e.target.value,
                            }))
                          }
                          placeholder="https://preview.example.com"
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Cover image URL
                        </label>
                        <input
                          type="url"
                          value={modalForm.coverImage}
                          onChange={(e) =>
                            setModalForm((prev) => ({
                              ...prev,
                              coverImage: e.target.value,
                            }))
                          }
                          placeholder="https://images.unsplash.com/..."
                          className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                        Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={modalForm.tags}
                        onChange={(e) =>
                          setModalForm((prev) => ({
                            ...prev,
                            tags: e.target.value,
                          }))
                        }
                        placeholder="react, typescript, architecture"
                        className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
                        Release notes
                      </label>
                      <textarea
                        rows={4}
                        value={modalForm.releaseNotes}
                        onChange={(e) =>
                          setModalForm((prev) => ({
                            ...prev,
                            releaseNotes: e.target.value,
                          }))
                        }
                        placeholder="Highlights, architecture decisions, or changelog notes..."
                        className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                )}

                {/* Step 5: Review Summary */}
                {wizardStep === 4 && (
                  <div
                    key="step-review"
                    className={cn(
                      "border border-border-muted bg-panel divide-y divide-border-muted",
                      wizardDirection === "next"
                        ? "animate-step-next"
                        : "animate-step-prev"
                    )}
                  >
                    <div className="p-6 sm:px-8">
                      <h3 className="text-sm font-semibold text-fg">
                        Review before{" "}
                        {projectModal.mode === "edit" ? "saving" : "publishing"}
                      </h3>
                      <p className="mt-0.5 text-xs text-fg-muted">
                        Confirm all project details below. Select any section to make changes.
                      </p>
                    </div>

                    <div className="p-6 sm:px-8 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          General information
                        </span>
                        <button
                          type="button"
                          onClick={() => onGoToStep(0)}
                          className="text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Project name
                          </dt>
                          <dd className="mt-0.5 font-medium text-fg">
                            {modalForm.name.trim() || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Deployment URL
                          </dt>
                          <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                            {modalForm.deploymentUrl.trim() || "Auto-generated"}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Description
                          </dt>
                          <dd className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                            {modalForm.description.trim() ||
                              "No description provided."}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="p-6 sm:px-8 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Repository & stack
                        </span>
                        <button
                          type="button"
                          onClick={() => onGoToStep(1)}
                          className="text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Language
                          </dt>
                          <dd className="mt-0.5 text-xs font-medium text-fg">
                            {modalForm.language.trim() || "TypeScript"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Branch
                          </dt>
                          <dd className="mt-0.5 font-mono text-xs text-fg">
                            {modalForm.branch.trim() || "main"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            License
                          </dt>
                          <dd className="mt-0.5 text-xs text-fg">
                            {modalForm.license}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Category
                          </dt>
                          <dd className="mt-0.5 text-xs text-fg">
                            {PROJECT_CATEGORY_LABELS[modalForm.projectType] ??
                              modalForm.projectType}
                          </dd>
                        </div>
                      </dl>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span
                          className={cn(
                            "inline-flex items-center border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
                            modalForm.visibility === "private"
                              ? "border-attention/40 text-attention"
                              : "border-success-fg/40 text-success-fg"
                          )}
                        >
                          {modalForm.visibility === "private" ? "Private" : "Public"}
                        </span>
                        {modalForm.visibility === "private" && (
                          <span className="font-mono text-xs font-semibold text-fg">
                            R$ {modalForm.price.trim() || "0.00"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 sm:px-8 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Preview visibility
                        </span>
                        <button
                          type="button"
                          onClick={() => onGoToStep(2)}
                          className="text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      {(() => {
                        const visibleSet = new Set(modalForm.previewFiles);
                        const restrictedEntries = Object.entries(
                          modalForm.hiddenLines
                        ).filter(
                          ([path, lines]) =>
                            visibleSet.has(path) && lines.length > 0
                        );
                        const totalHiddenLines = restrictedEntries.reduce(
                          (sum, [, lines]) => sum + lines.length,
                          0
                        );

                        return (
                          <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            <div>
                              <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                                Available files
                              </dt>
                              <dd className="mt-0.5 font-mono text-xs text-fg tabular-nums">
                                {modalForm.previewFiles.length} file
                                {modalForm.previewFiles.length === 1 ? "" : "s"}{" "}
                                selected
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                                Line restrictions
                              </dt>
                              <dd className="mt-0.5 font-mono text-xs text-fg tabular-nums">
                                {totalHiddenLines > 0
                                  ? `${totalHiddenLines} hidden line${totalHiddenLines === 1 ? "" : "s"} across ${restrictedEntries.length} file${restrictedEntries.length === 1 ? "" : "s"}`
                                  : "All lines available"}
                              </dd>
                            </div>
                          </dl>
                        );
                      })()}
                    </div>

                    <div className="p-6 sm:px-8 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                          Presentation & release
                        </span>
                        <button
                          type="button"
                          onClick={() => onGoToStep(3)}
                          className="text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Website preview URL
                          </dt>
                          <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                            {modalForm.previewUrl.trim() || "Not provided"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Cover image
                          </dt>
                          <dd className="mt-0.5 truncate font-mono text-xs text-fg">
                            {modalForm.coverImage.trim() || "Not provided"}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                            Tags
                          </dt>
                          <dd className="mt-1 flex flex-wrap gap-1.5">
                            {modalForm.tags
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean).length > 0 ? (
                              modalForm.tags
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean)
                                .map((tag) => (
                                  <span
                                    key={tag}
                                    className="border border-border-muted bg-canvas-inset px-2 py-0.5 font-mono text-[11px] text-fg-muted"
                                  >
                                    {tag}
                                  </span>
                                ))
                            ) : (
                              <span className="text-xs text-fg-subtle">None</span>
                            )}
                          </dd>
                        </div>
                        {modalForm.releaseNotes.trim() && (
                          <div className="sm:col-span-2">
                            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
                              Release notes
                            </dt>
                            <dd className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                              {modalForm.releaseNotes.trim()}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Fixed Modal Footer */}
        <footer className="absolute inset-x-0 bottom-0 z-10 flex h-16 items-center justify-end gap-3 border-t border-border-muted bg-panel px-6">
          {publishPhase !== "idle" ? (
            <button
              type="button"
              disabled
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-none px-5 text-xs font-semibold text-white",
                publishPhase === "success"
                  ? "bg-success-fg"
                  : "bg-accent-emphasis/80 cursor-not-allowed"
              )}
            >
              {publishPhase === "success" ? (
                <>
                  <Octicon name="check" className="h-3.5 w-3.5" />
                  Concluído
                </>
              ) : projectModal.mode === "edit" ? (
                "Salvando..."
              ) : (
                "Publicando..."
              )}
            </button>
          ) : (
            <>
              {wizardStep === 0 ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center rounded-none border border-border bg-transparent px-4 text-xs font-semibold text-fg-muted transition-colors hover:border-border-emphasis hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  Cancelar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onGoToStep(wizardStep - 1)}
                  className="inline-flex h-9 items-center rounded-none border border-border bg-transparent px-4 text-xs font-semibold text-fg-muted transition-colors hover:border-border-emphasis hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  Voltar
                </button>
              )}

              {wizardStep < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onGoToStep(wizardStep + 1)}
                  className="inline-flex h-9 items-center rounded-none bg-accent-emphasis px-5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                >
                  Próximo
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-none bg-accent-emphasis px-5 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                >
                  {projectModal.mode === "edit" ? "Salvar" : "Publicar"}
                </button>
              )}
            </>
          )}
        </footer>
      </form>
    </div>,
    document.body
  );
}
