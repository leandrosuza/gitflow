import { OWN_PROFILE } from "@/lib/developers";

export type Level = "Aprendiz" | "Junior" | "Pleno" | "Senior";
export type DeveloperLevel = Level;

export const LEVELS: Level[] = ["Aprendiz", "Junior", "Pleno", "Senior"];
export const LEVEL_ORDER: Level[] = LEVELS;

export const LEVEL_THRESHOLDS: Record<Level, number> = {
  Aprendiz: 0,
  Junior: 1000,
  Pleno: 5000,
  Senior: 15000,
};

export function getLevelFromXP(xp: number): Level {
  if (xp >= LEVEL_THRESHOLDS.Senior) return "Senior";
  if (xp >= LEVEL_THRESHOLDS.Pleno) return "Pleno";
  if (xp >= LEVEL_THRESHOLDS.Junior) return "Junior";
  return "Aprendiz";
}

export interface LevelProgress {
  level: DeveloperLevel;
  nextLevel: DeveloperLevel | null;
  currentInTier: number;
  neededForTier: number;
  percentage: number;
  xpToNext: number;
}

export function getLevelProgress(xp: number): LevelProgress {
  const currentLevel = getLevelFromXP(xp);
  const currentIndex = LEVEL_ORDER.indexOf(currentLevel);
  const nextLevel =
    currentIndex < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[currentIndex + 1] : null;

  const currentThreshold = LEVEL_THRESHOLDS[currentLevel];
  const nextThreshold = nextLevel ? LEVEL_THRESHOLDS[nextLevel] : currentThreshold;

  const currentInTier = Math.max(0, xp - currentThreshold);
  const neededForTier = nextLevel
    ? Math.max(1, nextThreshold - currentThreshold)
    : 1;
  const percentage = nextLevel
    ? Math.min(100, Math.max(0, Math.round((currentInTier / neededForTier) * 100)))
    : 100;
  const xpToNext = nextLevel ? Math.max(0, nextThreshold - xp) : 0;

  return {
    level: currentLevel,
    nextLevel,
    currentInTier,
    neededForTier,
    percentage,
    xpToNext,
  };
}

export function levelRank(level: Level): number {
  return LEVELS.indexOf(level);
}

export function formatLevels(levels: Level[]): string {
  if (levels.length === 1) return levels[0];
  if (levels.length === 2) return `${levels[0]} ou ${levels[1]}`;
  return `${levels.slice(0, -1).join(", ")} ou ${levels[levels.length - 1]}`;
}

// Classification of the currently signed-in (mock) user, derived from XP
export const CURRENT_USER_LEVEL: Level = getLevelFromXP(OWN_PROFILE.xp);

export function canApplyToJob(
  job: { allowedLevels?: Level[] },
  userLevel: Level = CURRENT_USER_LEVEL,
): boolean {
  if (!job.allowedLevels || job.allowedLevels.length === 0) return true;
  return job.allowedLevels.includes(userLevel);
}

// Team seniority levels (Nova, Junior, Pleno, Senior)
export type TeamLevel = "Nova" | "Junior" | "Pleno" | "Senior";

export const TEAM_LEVEL_ORDER: TeamLevel[] = ["Nova", "Junior", "Pleno", "Senior"];

export const TEAM_LEVEL_THRESHOLDS: Record<TeamLevel, number> = {
  Nova: 0,
  Junior: 5000,
  Pleno: 20000,
  Senior: 50000,
};

export const TEAM_LEVEL_TONES: Record<
  TeamLevel,
  "default" | "attention" | "accent" | "success"
> = {
  Nova: "default",
  Junior: "attention",
  Pleno: "accent",
  Senior: "success",
};

export function getTeamLevelFromXP(xp: number): TeamLevel {
  if (xp >= TEAM_LEVEL_THRESHOLDS.Senior) return "Senior";
  if (xp >= TEAM_LEVEL_THRESHOLDS.Pleno) return "Pleno";
  if (xp >= TEAM_LEVEL_THRESHOLDS.Junior) return "Junior";
  return "Nova";
}

export interface TeamLevelProgress {
  level: TeamLevel;
  nextLevel: TeamLevel | null;
  currentInTier: number;
  neededForTier: number;
  percentage: number;
  xpToNext: number;
}

export function getTeamLevelProgress(xp: number): TeamLevelProgress {
  const currentLevel = getTeamLevelFromXP(xp);
  const currentIndex = TEAM_LEVEL_ORDER.indexOf(currentLevel);
  const nextLevel =
    currentIndex < TEAM_LEVEL_ORDER.length - 1
      ? TEAM_LEVEL_ORDER[currentIndex + 1]
      : null;

  const currentThreshold = TEAM_LEVEL_THRESHOLDS[currentLevel];
  const nextThreshold = nextLevel
    ? TEAM_LEVEL_THRESHOLDS[nextLevel]
    : TEAM_LEVEL_THRESHOLDS[currentLevel] * 2;

  const currentInTier = Math.max(0, xp - currentThreshold);
  const neededForTier = Math.max(1, nextThreshold - currentThreshold);
  const percentage = Math.min(
    100,
    Math.max(0, Math.round((currentInTier / neededForTier) * 100))
  );
  const xpToNext = nextLevel ? Math.max(0, nextThreshold - xp) : 0;

  return {
    level: currentLevel,
    nextLevel,
    currentInTier,
    neededForTier,
    percentage,
    xpToNext,
  };
}
