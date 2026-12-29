import { cn } from "@/lib/utils";
import { PROJECT_CATEGORY_LABELS, type ProjectModalForm } from "@/lib/projects";

interface ProjectReviewStepProps {
  mode: "publish" | "edit";
  wizardDirection: "next" | "prev";
  modalForm: ProjectModalForm;
  onGoToStep: (target: number) => void;
}

export function ProjectReviewStep({
  mode,
  wizardDirection,
  modalForm,
  onGoToStep,
}: ProjectReviewStepProps) {
  const visibleSet = new Set(modalForm.previewFiles);
  const restrictedEntries = Object.entries(modalForm.hiddenLines).filter(
    ([path, lines]) => visibleSet.has(path) && lines.length > 0
  );
  const totalHiddenLines = restrictedEntries.reduce(
    (sum, [, lines]) => sum + lines.length,
    0
  );
  const parsedTags = modalForm.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      key="step-review"
      className={cn(
        "border border-border-muted bg-panel divide-y divide-border-muted",
        wizardDirection === "next" ? "animate-step-next" : "animate-step-prev"
      )}
    >
      <div className="p-6 sm:px-8">
        <h3 className="text-sm font-semibold text-fg">
          Review before {mode === "edit" ? "saving" : "publishing"}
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
              {modalForm.description.trim() || "No description provided."}
            </dd>
          </div>
        </dl>
      </div>

      <div className="p-6 sm:px-8 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Repository &amp; stack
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
            <dd className="mt-0.5 text-xs text-fg">{modalForm.license}</dd>
          </div>

          <div>
            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
              Category
            </dt>
            <dd className="mt-0.5 text-xs text-fg">
              {PROJECT_CATEGORY_LABELS[modalForm.projectType] ?? modalForm.projectType}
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

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-fg-subtle">
              Available files
            </dt>
            <dd className="mt-0.5 font-mono text-xs text-fg tabular-nums">
              {modalForm.previewFiles.length} file
              {modalForm.previewFiles.length === 1 ? "" : "s"} selected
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
      </div>

      <div className="p-6 sm:px-8 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Presentation &amp; release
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
              {parsedTags.length > 0 ? (
                parsedTags.map((tag) => (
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
  );
}
