/**
 * Constants matching GitHub API limits
 * Source: https://docs.github.com/en/rest/users/users
 */

export const GITHUB_LIMITS = {
  BIO_MAX_LENGTH: 160,
  NAME_MAX_LENGTH: 39,
  USERNAME_MAX_LENGTH: 39,
  LOCATION_MAX_LENGTH: 100,
  COMPANY_MAX_LENGTH: 100,
  WEBSITE_MAX_LENGTH: 200,
  TWITTER_USERNAME_MAX_LENGTH: 100,
} as const;

/**
 * Validates if a field value exceeds GitHub's character limit
 */
export function validateGitHubField(field: keyof typeof GITHUB_LIMITS, value: string): {
  valid: boolean;
  error?: string;
} {
  const maxLength = GITHUB_LIMITS[field];
  if (value.length > maxLength) {
    return {
      valid: false,
      error: `${field} must be ${maxLength} characters or less (currently ${value.length})`,
    };
  }
  return { valid: true };
}
