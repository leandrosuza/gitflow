"use client";

import type { Dispatch, SetStateAction } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CreateTeamFormState {
  name: string;
  slug: string;
  description: string;
  location: string;
  website: string;
}

interface CreateTeamModalProps {
  form: CreateTeamFormState;
  setForm: Dispatch<SetStateAction<CreateTeamFormState>>;
  onClose: () => void;
  onCreate: () => void;
}

export function CreateTeamModal({
  form,
  setForm,
  onClose,
  onCreate,
}: CreateTeamModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-none border border-border bg-panel p-6 shadow-xl"
      >
        <div className="flex items-center justify-between mb-6 border-b border-border-muted pb-3">
          <h2 className="text-lg font-semibold text-fg">Create New Team</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-none hover:bg-panel-hover text-fg-muted hover:text-fg cursor-pointer"
          >
            <Octicon name="x" className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-fg mb-1.5">
              Team Name
            </label>
            <Input
              type="text"
              placeholder="e.g., React Architecture"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-fg mb-1.5">
              Slug
            </label>
            <Input
              type="text"
              placeholder="e.g., react-architecture"
              value={form.slug}
              onChange={(e) =>
                setForm({
                  ...form,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                })
              }
              className="h-10 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-fg mb-1.5">
              Description
            </label>
            <textarea
              placeholder="Describe your team's mission..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full min-h-[80px] rounded-none border border-border bg-canvas px-3 py-2 text-sm text-fg placeholder:text-fg-muted focus:border-border-emphasis focus:outline-none focus:ring-1 focus:ring-border-emphasis resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-fg mb-1.5">
              Location (optional)
            </label>
            <Input
              type="text"
              placeholder="e.g., San Francisco, CA"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="h-10 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-fg mb-1.5">
              Website (optional)
            </label>
            <Input
              type="url"
              placeholder="https://example.com"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="h-10 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-muted">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={onCreate}>
              Create Team
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
