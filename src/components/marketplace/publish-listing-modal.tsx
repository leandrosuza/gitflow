"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_META,
  type MarketplaceBillingUnit,
  type MarketplaceCategory,
  type MarketplaceFormState,
} from "@/lib/marketplace";
import { cn } from "@/lib/utils";

interface PublishListingModalProps {
  form: MarketplaceFormState;
  setForm: Dispatch<SetStateAction<MarketplaceFormState>>;
  onClose: () => void;
  onPublish: () => void;
}

const CATEGORIES: MarketplaceCategory[] = ["course", "project", "service"];

const BILLING_UNITS: { value: MarketplaceBillingUnit; label: string }[] = [
  { value: "one-time", label: "One-time" },
  { value: "per hour", label: "Per hour" },
  { value: "per sprint", label: "Per sprint" },
  { value: "free", label: "Free" },
];

export function PublishListingModal({
  form,
  setForm,
  onClose,
  onPublish,
}: PublishListingModalProps) {
  const meta = CATEGORY_META[form.category];
  const isFree = form.billingUnit === "free";
  const canSubmit =
    form.title.trim().length > 0 && form.description.trim().length > 0;

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onPublish();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Publish Marketplace Listing"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-none border border-border bg-panel p-6 shadow-2xl"
      >
        <div className="mb-6 flex items-center justify-between border-b border-border-muted pb-3">
          <div>
            <h2 className="text-lg font-semibold text-fg">
              Publish to Marketplace
            </h2>
            <p className="text-xs text-fg-muted">
              List a developer course, starter project, or engineering service.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-none text-fg-muted hover:bg-panel-hover hover:text-fg cursor-pointer"
          >
            <Octicon name="x" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-fg">
              Listing Type
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((category) => {
                const info = CATEGORY_META[category];
                const selected = form.category === category;

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        category,
                        billingUnit:
                          category === "service" && prev.billingUnit === "one-time"
                            ? "per hour"
                            : prev.billingUnit,
                      }))
                    }
                    className={cn(
                      "flex h-10 items-center justify-center gap-2 border px-3 text-xs font-semibold transition-colors cursor-pointer",
                      selected
                        ? "border-accent-border bg-accent-subtle text-fg"
                        : "border-border bg-canvas-inset text-fg-muted hover:border-border-emphasis hover:text-fg"
                    )}
                  >
                    <Octicon
                      name={info.icon}
                      size={14}
                      className={selected ? "text-accent" : "text-fg-muted"}
                    />
                    <span>{info.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-fg">
              Title
            </label>
            <Input
              type="text"
              placeholder={
                form.category === "course"
                  ? "e.g., Production TypeScript Architecture"
                  : form.category === "project"
                  ? "e.g., Next.js Analytics SaaS Boilerplate"
                  : "e.g., Frontend Performance & Core Web Vitals Audit"
              }
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className="h-10 text-sm normal-case tracking-normal"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-fg">
              Description
            </label>
            <textarea
              placeholder="Explain what developers or teams get from this listing..."
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="min-h-[88px] w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg">
                Price (USD)
              </label>
              <Input
                type="number"
                min={0}
                step={1}
                disabled={isFree}
                placeholder={isFree ? "Free" : "79"}
                value={isFree ? "" : form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
                className="h-10 text-sm normal-case tracking-normal"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg">
                Billing Model
              </label>
              <select
                value={form.billingUnit}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    billingUnit: e.target.value as MarketplaceBillingUnit,
                  }))
                }
                className="h-10 w-full rounded-none border border-border bg-canvas-inset px-3 text-sm text-fg outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent"
              >
                {BILLING_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg">
                {meta.highlightLabel}
              </label>
              <Input
                type="text"
                placeholder={meta.highlightPlaceholder}
                value={form.highlight}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, highlight: e.target.value }))
                }
                className="h-10 text-sm normal-case tracking-normal"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg">
                Tags (comma separated)
              </label>
              <Input
                type="text"
                placeholder="TypeScript, Next.js, Docker"
                value={form.tags}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tags: e.target.value }))
                }
                className="h-10 text-sm normal-case tracking-normal"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-fg">
              Deliverables (one per line, optional)
            </label>
            <textarea
              placeholder={"Full source repository\nArchitecture walkthrough\nDocumentation & tests"}
              value={form.deliverables}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, deliverables: e.target.value }))
              }
              className="min-h-[76px] w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-fg">
              Cover Image URL (optional)
            </label>
            <Input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={form.coverImage}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coverImage: e.target.value }))
              }
              className="h-10 text-sm normal-case tracking-normal"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border-muted pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              <Octicon name="plus" size={15} />
              Publish {meta.label}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
