import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  LEVEL_ORDER,
  LEVEL_THRESHOLDS,
  type DeveloperLevel,
} from "@/lib/levels";

interface LevelInfo {
  level: DeveloperLevel;
  nextLevel: DeveloperLevel | null;
  percentage: number;
  currentInTier: number;
  xpToNext: number;
}

interface ProfileClassificationTabProps {
  xp: number;
  levelInfo: LevelInfo;
  levelTones: Record<DeveloperLevel, "default" | "attention" | "accent" | "success">;
}

const TIER_DESCRIPTIONS: Record<DeveloperLevel, string> = {
  Aprendiz: "Starting tier for new developers joining the GitFlow community.",
  Junior: "Unlocked at 1,000 XP. Active contributors participating in tasks and pull requests.",
  Pleno: "Unlocked at 5,000 XP. Experienced engineers reviewing code and collaborating across teams.",
  Senior: "Unlocked at 15,000+ XP. Core maintainers, architecture leads, and top contributors.",
};

export function ProfileClassificationTab({
  xp,
  levelInfo,
  levelTones,
}: ProfileClassificationTabProps) {
  const nextThreshold = levelInfo.nextLevel
    ? (LEVEL_THRESHOLDS[levelInfo.nextLevel] ?? xp)
    : xp;

  return (
    <div className="space-y-4">
      <div className="bg-panel rounded-none border border-border-muted p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-muted pb-4">
          <div>
            <h2 className="text-base font-semibold text-fg">
              Developer Classification &amp; XP Progression
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Track rank tiers, total earned XP, and progress milestones across the platform.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none bg-canvas-inset border border-border-muted">
            <span className="text-xs text-fg-muted">Current Rank:</span>
            <Badge tone={levelTones[levelInfo.level]} className="text-xs font-bold">
              {levelInfo.level}
            </Badge>
          </div>
        </div>

        <div className="rounded-none border border-border-muted bg-canvas-inset/60 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-fg">
              Progress to {levelInfo.nextLevel ?? "Max Rank"}
            </span>
            <span className="font-mono font-semibold text-accent tabular-nums">
              {xp.toLocaleString("en-US")} / {nextThreshold.toLocaleString("en-US")} XP
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-none border border-border-muted bg-panel p-0.5">
            <div
              className="h-full rounded-none bg-success-fg transition-all duration-500 shadow-sm"
              style={{ width: `${levelInfo.percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-fg-muted">
            <span className="tabular-nums">
              {levelInfo.currentInTier.toLocaleString("en-US")} XP in current tier
            </span>
            <span className="tabular-nums">
              {levelInfo.nextLevel
                ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP remaining`
                : "Maximum tier reached"}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Rank Tier Requirements
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEVEL_ORDER.map((tier) => {
              const threshold = LEVEL_THRESHOLDS[tier];
              const isCurrent = tier === levelInfo.level;
              const isUnlocked = xp >= threshold;

              return (
                <div
                  key={tier}
                  className={cn(
                    "rounded-none border p-4 flex flex-col gap-2 transition-colors",
                    isCurrent
                      ? "border-accent bg-accent-subtle/30"
                      : isUnlocked
                        ? "border-border-muted bg-panel-hover/40"
                        : "border-border-muted/50 bg-panel opacity-70"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-fg flex items-center gap-2">
                      {tier}
                      {isCurrent && (
                        <span className="rounded-none bg-accent text-white text-[10px] font-bold px-1.5 py-0.2 uppercase">
                          Current
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                      {threshold.toLocaleString("en-US")} XP+
                    </span>
                  </div>

                  <p className="text-xs text-fg-muted leading-relaxed">
                    {TIER_DESCRIPTIONS[tier]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
