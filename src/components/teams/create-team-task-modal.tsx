"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { createPortal } from "react-dom";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TeamProject } from "@/lib/teams";
import type { TaskPriority } from "@/lib/tasks";

export interface TeamTaskFormState {
  title: string;
  description: string;
  projectId: string;
  priority: TaskPriority;
  estimate: string;
  tags: string;
}

interface CreateTeamTaskModalProps {
  teamName: string;
  teamProjects: TeamProject[];
  form: TeamTaskFormState;
  setForm: Dispatch<SetStateAction<TeamTaskFormState>>;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function CreateTeamTaskModal({
  teamName,
  teamProjects,
  form,
  setForm,
  onClose,
  onSubmit,
}: CreateTeamTaskModalProps) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-none border border-border bg-panel p-6 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-muted pb-3">
          <div>
            <h2 className="text-base font-semibold text-fg">
              Create Organization Task
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Publish a task linked to a {teamName} repository.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-none text-fg-muted hover:bg-panel-hover hover:text-fg cursor-pointer"
            aria-label="Close modal"
          >
            <Octicon name="x" className="h-5 w-5" />
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Title
          </label>
          <Input
            required
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Enter task title"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Organization Project
          </label>
          <select
            value={form.projectId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, projectId: e.target.value }))
            }
            className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
          >
            {teamProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Description
          </label>
          <textarea
            required
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Describe the task requirements and expected outcome..."
            className="min-h-[96px] w-full rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Priority
            </label>
            <select
              value={form.priority}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  priority: e.target.value as TaskPriority,
                }))
              }
              className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none focus:border-accent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Estimate
            </label>
            <Input
              value={form.estimate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, estimate: e.target.value }))
              }
              placeholder="e.g., 4h"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Tags (comma-separated)
          </label>
          <Input
            value={form.tags}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, tags: e.target.value }))
            }
            placeholder="frontend, testing, performance..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-muted">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Publish Task</Button>
        </div>
      </form>
    </div>,
    document.body
  );
}
