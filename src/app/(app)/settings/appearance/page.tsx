"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Theme = "system" | "light" | "dark";
type Density = "comfortable" | "compact";

export default function AppearanceSettingsPage() {
  const [theme, setTheme] = useState<Theme>("system");
  const [density, setDensity] = useState<Density>("comfortable");
  const [sidebar, setSidebar] = useState(true);
  const [animations, setAnimations] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">Appearance</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Customize your interface theme and layout
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Theme */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Theme</h2>
          <div className="grid grid-cols-3 gap-3">
            {(["system", "light", "dark"] as Theme[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors cursor-pointer",
                  theme === t
                    ? "border-accent bg-panel-hover"
                    : "border-border hover:border-border-emphasis"
                )}
              >
                <div className={cn(
                  "h-12 w-12 rounded-full border-2",
                  t === "system" && "bg-gradient-to-br from-gray-100 to-gray-800",
                  t === "light" && "bg-gray-100",
                  t === "dark" && "bg-gray-800"
                )} />
                <span className="text-sm font-medium capitalize text-fg">{t}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {theme === "system" && "Uses your system's theme preference"}
            {theme === "light" && "Always use light mode"}
            {theme === "dark" && "Always use dark mode"}
          </p>
        </div>

        {/* Density */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Density</h2>
          <div className="grid grid-cols-2 gap-3">
            {(["comfortable", "compact"] as Density[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors cursor-pointer",
                  density === d
                    ? "border-accent bg-panel-hover"
                    : "border-border hover:border-border-emphasis"
                )}
              >
                <div className="flex gap-1">
                  {d === "comfortable" ? (
                    <>
                      <div className="h-8 w-8 rounded bg-canvas-inset" />
                      <div className="h-8 w-8 rounded bg-canvas-inset" />
                      <div className="h-8 w-8 rounded bg-canvas-inset" />
                    </>
                  ) : (
                    <>
                      <div className="h-5 w-5 rounded bg-canvas-inset" />
                      <div className="h-5 w-5 rounded bg-canvas-inset" />
                      <div className="h-5 w-5 rounded bg-canvas-inset" />
                    </>
                  )}
                </div>
                <span className="text-sm font-medium capitalize text-fg">{d}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {density === "comfortable" && "More spacing and larger elements"}
            {density === "compact" && "Denser layout for more content"}
          </p>
        </div>

        {/* Layout Options */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Layout options</h2>
          <div className="divide-y divide-border-muted/50">
            <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-fg">Show sidebar</p>
                <p className="text-xs text-fg-muted">
                  Display navigation sidebar on the left
                </p>
              </div>
              <input
                type="checkbox"
                checked={sidebar}
                onChange={(e) => setSidebar(e.target.checked)}
                className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-fg">Enable animations</p>
                <p className="text-xs text-fg-muted">
                  Show smooth transitions and animations
                </p>
              </div>
              <input
                type="checkbox"
                checked={animations}
                onChange={(e) => setAnimations(e.target.checked)}
                className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <span className={cn(
            "text-sm font-medium transition-opacity",
            saved ? "text-success-fg opacity-100" : "opacity-0"
          )}>
            Appearance preferences saved
          </span>
          <button
            type="submit"
            className="h-9 rounded-md bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
