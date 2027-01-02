export const PROFILE_LANGUAGES = [
  { code: "en", label: "English", native: "English (US)" },
  { code: "pt-BR", label: "Português (Brasil)", native: "Brazilian Portuguese" },
  { code: "es", label: "Español", native: "Spanish" },
  { code: "fr", label: "Français", native: "French" },
  { code: "de", label: "Deutsch", native: "German" },
  { code: "it", label: "Italiano", native: "Italian" },
  { code: "ja", label: "日本語", native: "Japanese" },
  { code: "zh-CN", label: "中文 (简体)", native: "Simplified Chinese" },
] as const;

export const ALLOWED_PROFILE_LANGUAGE_LABELS = new Set<string>(
  PROFILE_LANGUAGES.map((lang) => lang.label),
);

export const PROFILE_LIMITS = {
  SKILL_MAX_LENGTH: 50,
  SKILLS_MAX_COUNT: 50,
  PUBLIC_SLUG_MIN: 3,
  PUBLIC_SLUG_MAX: 39,
  ROLE_MAX_LENGTH: 120,
  COMPANY_MAX_LENGTH: 120,
  DESCRIPTION_MAX_LENGTH: 2000,
} as const;

const PUBLIC_SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,37}[a-z0-9])$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function normalizePublicSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidPublicSlug(slug: string): boolean {
  return (
    slug.length >= PROFILE_LIMITS.PUBLIC_SLUG_MIN &&
    slug.length <= PROFILE_LIMITS.PUBLIC_SLUG_MAX &&
    PUBLIC_SLUG_REGEX.test(slug)
  );
}

export function isValidProfileLanguage(label: string): boolean {
  return ALLOWED_PROFILE_LANGUAGE_LABELS.has(label);
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatIsoDateShort(value: string): string {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthLabel = MONTH_SHORT_NAMES[month - 1];
  if (!monthLabel) return value;
  return `${monthLabel} ${day}, ${year}`;
}

export function formatExperiencePeriod(
  startDate: string,
  endDate: string | null,
  isCurrent: boolean,
): string {
  const startLabel = formatIsoDateShort(startDate);
  if (isCurrent) {
    return `${startLabel} – Present`;
  }
  if (!endDate) {
    return startLabel;
  }
  return `${startLabel} – ${formatIsoDateShort(endDate)}`;
}

export interface ValidatedExperiencePayload {
  role: string;
  company: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
}

export function validateExperiencePayload(
  input: Record<string, unknown>,
):
  | { ok: true; data: ValidatedExperiencePayload }
  | { ok: false; error: string } {
  const role = typeof input.role === "string" ? input.role.trim() : "";
  const company = typeof input.company === "string" ? input.company.trim() : "";
  const startDate =
    typeof input.startDate === "string" ? input.startDate.trim() : "";
  const rawEndDate =
    typeof input.endDate === "string" ? input.endDate.trim() : "";
  const isCurrent = Boolean(input.isCurrent);
  const description =
    typeof input.description === "string" ? input.description.trim() : "";

  if (!role) {
    return { ok: false, error: "Role / job title is required." };
  }
  if (role.length > PROFILE_LIMITS.ROLE_MAX_LENGTH) {
    return {
      ok: false,
      error: `Role must be ${PROFILE_LIMITS.ROLE_MAX_LENGTH} characters or less.`,
    };
  }

  if (!company) {
    return { ok: false, error: "Company / organization is required." };
  }
  if (company.length > PROFILE_LIMITS.COMPANY_MAX_LENGTH) {
    return {
      ok: false,
      error: `Company must be ${PROFILE_LIMITS.COMPANY_MAX_LENGTH} characters or less.`,
    };
  }

  if (!startDate || !isValidIsoDate(startDate)) {
    return { ok: false, error: "Please select a valid start date." };
  }

  let endDate: string | null = null;
  if (!isCurrent) {
    if (!rawEndDate || !isValidIsoDate(rawEndDate)) {
      return {
        ok: false,
        error: "Please select a valid end date or mark as currently working here.",
      };
    }
    if (rawEndDate < startDate) {
      return {
        ok: false,
        error: "End date cannot be earlier than start date.",
      };
    }
    endDate = rawEndDate;
  }

  if (description.length > PROFILE_LIMITS.DESCRIPTION_MAX_LENGTH) {
    return {
      ok: false,
      error: `Description must be ${PROFILE_LIMITS.DESCRIPTION_MAX_LENGTH} characters or less.`,
    };
  }

  return {
    ok: true,
    data: {
      role,
      company,
      startDate,
      endDate,
      isCurrent,
      description,
    },
  };
}
