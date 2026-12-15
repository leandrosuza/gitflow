import { OWN_PROFILE } from "@/lib/developers";

export type Level = "Aprendiz" | "Junior" | "Pleno" | "Senior";

export const LEVELS: Level[] = ["Aprendiz", "Junior", "Pleno", "Senior"];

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
