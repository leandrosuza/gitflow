"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import {
  SettingsPage,
  SettingsSection,
  Toggle,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";

type Theme = "system" | "light" | "dark";
type Density = "comfortable" | "compact";

export default function AppearanceSettingsPage() {
  const [theme, setTheme] = useState<Theme>("system");
  const [density, setDensity] = useState<Density>("comfortable");
  const [sidebar, setSidebar] = useState(true);
  const [animations, setAnimations] = useState(true);
  const [saved, triggerSaved] = useTimedFlag(3000);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaved();
  };

  return (
    <SettingsPage
      title="Appearance"
      description="Customize your interface theme and layout"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection title="Theme">
          <div className="grid grid-cols-3 gap-3">
            {(["system", "light", "dark"] as Theme[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-none border p-4 transition-colors cursor-pointer",
                  theme === t
                    ? "border-accent bg-panel-hover"
                    : "border-border hover:border-border-emphasis"
                )}
              >
                <div
                  className={cn(
                    "h-12 w-12 rounded-full border-2",
                    t === "system" && "bg-gradient-to-br from-gray-100 to-gray-800",
                    t === "light" && "bg-gray-100",
                    t === "dark" && "bg-gray-800"
                  )}
                />
                <span className="text-sm font-medium capitalize text-fg">
                  {t}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {theme === "system" && "Uses your system's theme preference"}
            {theme === "light" && "Always use light mode"}
            {theme === "dark" && "Always use dark mode"}
          </p>
        </SettingsSection>

        <SettingsSection
          title="Density"
          description="Choose how much spacing the interface uses"
        >
          <div className="grid grid-cols-2 gap-3">
            {(["comfortable", "compact"] as Density[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-none border p-4 transition-colors cursor-pointer",
                  density === d
                    ? "border-accent bg-panel-hover"
                    : "border-border hover:border-border-emphasis"
                )}
              >
                <div className="flex gap-1">
                  {(d === "comfortable"
                    ? ["h-8 w-8", "h-8 w-8", "h-8 w-8"]
                    : ["h-5 w-5", "h-5 w-5", "h-5 w-5"]
                  ).map((size, i) => (
                    <div
                      key={i}
                      className={cn("rounded-none bg-canvas-inset", size)}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium capitalize text-fg">
                  {d}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {density === "comfortable" && "More spacing and larger elements"}
            {density === "compact" && "Denser layout for more content"}
          </p>
        </SettingsSection>

        <SettingsSection title="Layout options">
          <div className="divide-y divide-border-muted/50">
            <Toggle
              checked={sidebar}
              onChange={setSidebar}
              label="Show sidebar"
              description="Display navigation sidebar on the left"
            />
            <Toggle
              checked={animations}
              onChange={setAnimations}
              label="Enable animations"
              description="Show smooth transitions and animations"
            />
          </div>
        </SettingsSection>

        <SettingsSaveBar
          saved={saved}
          message="Appearance preferences saved"
        />
      </form>
    </SettingsPage>
  );
}
