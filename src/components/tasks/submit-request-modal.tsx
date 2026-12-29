"use client";

import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";

export interface PrSubmissionForm {
  title: string;
  branch: string;
  filePath: string;
  summary: string;
  codeSnippet: string;
}

interface SubmitRequestModalProps {
  repository: string;
  ownerUsername: string;
  form: PrSubmissionForm;
  onChange: (form: PrSubmissionForm) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SubmitRequestModal({
  repository,
  ownerUsername,
  form,
  onChange,
  onClose,
  onSubmit,
}: SubmitRequestModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={onSubmit}
        className="flex w-full max-w-xl flex-col gap-4 rounded-none border border-border-muted bg-panel p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-fg">
              Submit Contribution Request
            </h2>
            <p className="mt-0.5 text-xs text-fg-muted">
              Propose changes to {repository} for @{ownerUsername} to review
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-none p-1.5 text-fg-muted hover:bg-panel-hover hover:text-fg"
            aria-label="Close modal"
          >
            <Octicon name="x" size={16} />
          </button>
        </div>

        <div>
          <label
            htmlFor="pr-title"
            className="mb-1.5 block text-xs font-semibold text-fg-muted"
          >
            Request Title
          </label>
          <input
            id="pr-title"
            type="text"
            value={form.title}
            onChange={(e) => onChange({ ...form, title: e.target.value })}
            placeholder="e.g., feat(auth): implement password reset flow"
            required
            className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pr-branch"
              className="mb-1.5 block text-xs font-semibold text-fg-muted"
            >
              Source Branch
            </label>
            <input
              id="pr-branch"
              type="text"
              value={form.branch}
              onChange={(e) => onChange({ ...form, branch: e.target.value })}
              className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </div>

          <div>
            <label
              htmlFor="pr-file"
              className="mb-1.5 block text-xs font-semibold text-fg-muted"
            >
              Changed File Path
            </label>
            <input
              id="pr-file"
              type="text"
              value={form.filePath}
              onChange={(e) => onChange({ ...form, filePath: e.target.value })}
              className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pr-summary"
            className="mb-1.5 block text-xs font-semibold text-fg-muted"
          >
            Summary of Changes
          </label>
          <textarea
            id="pr-summary"
            rows={3}
            value={form.summary}
            onChange={(e) => onChange({ ...form, summary: e.target.value })}
            placeholder="Explain how your changes solve the task..."
            required
            className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor="pr-code"
            className="mb-1.5 block text-xs font-semibold text-fg-muted"
          >
            Code Diff / Snippet
          </label>
          <textarea
            id="pr-code"
            rows={4}
            value={form.codeSnippet}
            onChange={(e) => onChange({ ...form, codeSnippet: e.target.value })}
            className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 font-mono text-xs text-fg outline-none focus:border-accent"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            <Octicon name="gitPullRequest" className="mr-1.5 h-4 w-4" />
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  );
}
