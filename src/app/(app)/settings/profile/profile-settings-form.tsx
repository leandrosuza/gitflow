"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  SettingsPage,
  SettingsSection,
  SettingsField,
  SettingsInput,
  SettingsTextarea,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { GITHUB_LIMITS, validateGitHubField } from "@/lib/constants";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  username: string;
  bio: string | null;
  location: string | null;
  website: string | null;
  company: string | null;
  twitterUsername: string | null;
  avatar: string | null;
  githubUsername: string | null;
  openToWork: boolean;
  workMode: string | null;
  workLocation: string | null;
  headline: string | null;
}

interface ProfileSettingsFormProps {
  user: User;
}

export function ProfileSettingsForm({ user }: ProfileSettingsFormProps) {
  const router = useRouter();
  const [profile, setProfile] = useState({
    name: user.name,
    username: user.username,
    bio: user.bio || "",
    location: user.location || "",
    website: user.website || "",
    company: user.company || "",
    twitterUsername: user.twitterUsername || "",
    headline: user.headline || "",
    openToWork: user.openToWork,
    workMode: user.workMode || "",
    workLocation: user.workLocation || "",
  });

  const [saved, triggerSaved] = useTimedFlag(3000);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const nameCheck = validateGitHubField("NAME_MAX_LENGTH", profile.name);
    if (!nameCheck.valid) {
      newErrors.name = nameCheck.error!;
    }

    const usernameCheck = validateGitHubField("USERNAME_MAX_LENGTH", profile.username);
    if (!usernameCheck.valid) {
      newErrors.username = usernameCheck.error!;
    }

    const bioCheck = validateGitHubField("BIO_MAX_LENGTH", profile.bio);
    if (!bioCheck.valid) {
      newErrors.bio = bioCheck.error!;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          syncToGitHub: true,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      const data = await response.json();
      if (data.warning) {
        alert(data.warning);
      }

      triggerSaved();
      router.refresh();
    } catch (error) {
      console.error("Failed to save profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SettingsPage
      title="Profile"
      description="Manage your public profile information"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection title="Avatar">
          <div className="flex items-start gap-6">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-24 w-24 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-accent-emphasis text-2xl font-bold text-white">
                {profile.username.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1 space-y-3">
              <p className="text-xs text-fg-muted">
                Avatar is synced from your GitHub profile. Update it on GitHub to change it here.
              </p>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Public profile">
          <div className="space-y-4">
            <SettingsField
              label="Name"
              htmlFor="name"
              hint={`${profile.name.length}/${GITHUB_LIMITS.NAME_MAX_LENGTH} characters`}
            >
              <SettingsInput
                id="name"
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                maxLength={GITHUB_LIMITS.NAME_MAX_LENGTH}
                className={cn(errors.name && "border-accent")}
              />
              {errors.name && (
                <p className="text-xs text-accent mt-1">{errors.name}</p>
              )}
            </SettingsField>

            <SettingsField
              label="Username"
              htmlFor="username"
              hint="Your username is synced from GitHub. Update it on GitHub to change it here."
            >
              <div className="flex">
                <span className="flex items-center rounded-none border border-r-0 border-border bg-canvas-inset px-3 text-sm text-fg-muted">
                  @
                </span>
                <SettingsInput
                  id="username"
                  type="text"
                  value={profile.username}
                  disabled
                  className="rounded-none bg-canvas-inset"
                />
              </div>
            </SettingsField>

            <SettingsField
              label="Headline"
              htmlFor="headline"
              hint="GitFlow custom field (not synced with GitHub)"
            >
              <SettingsInput
                id="headline"
                type="text"
                value={profile.headline}
                onChange={(e) =>
                  setProfile({ ...profile, headline: e.target.value })
                }
                placeholder="Full-stack developer passionate about open source"
              />
            </SettingsField>

            <SettingsField
              label="Bio"
              htmlFor="bio"
              hint={`${profile.bio.length}/${GITHUB_LIMITS.BIO_MAX_LENGTH} characters. Synced with GitHub.`}
            >
              <SettingsTextarea
                id="bio"
                value={profile.bio}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
                placeholder="Tell others a little about yourself"
                maxLength={GITHUB_LIMITS.BIO_MAX_LENGTH}
                className={cn(errors.bio && "border-accent")}
              />
              {errors.bio && (
                <p className="text-xs text-accent mt-1">{errors.bio}</p>
              )}
            </SettingsField>

            <SettingsField
              label="Location"
              htmlFor="location"
              hint={`${profile.location.length}/${GITHUB_LIMITS.LOCATION_MAX_LENGTH} characters`}
            >
              <SettingsInput
                id="location"
                type="text"
                value={profile.location}
                onChange={(e) =>
                  setProfile({ ...profile, location: e.target.value })
                }
                maxLength={GITHUB_LIMITS.LOCATION_MAX_LENGTH}
              />
            </SettingsField>

            <SettingsField
              label="Website"
              htmlFor="website"
              hint={`${profile.website.length}/${GITHUB_LIMITS.WEBSITE_MAX_LENGTH} characters`}
            >
              <SettingsInput
                id="website"
                type="url"
                value={profile.website}
                onChange={(e) =>
                  setProfile({ ...profile, website: e.target.value })
                }
                placeholder="https://example.com"
                maxLength={GITHUB_LIMITS.WEBSITE_MAX_LENGTH}
              />
            </SettingsField>

            <SettingsField
              label="Company"
              htmlFor="company"
              hint={`${profile.company.length}/${GITHUB_LIMITS.COMPANY_MAX_LENGTH} characters`}
            >
              <SettingsInput
                id="company"
                type="text"
                value={profile.company}
                onChange={(e) =>
                  setProfile({ ...profile, company: e.target.value })
                }
                maxLength={GITHUB_LIMITS.COMPANY_MAX_LENGTH}
              />
            </SettingsField>

            <SettingsField
              label="Twitter username"
              htmlFor="twitterUsername"
              hint="Without @. Synced from GitHub profile."
            >
              <div className="flex">
                <span className="flex items-center rounded-none border border-r-0 border-border bg-canvas-inset px-3 text-sm text-fg-muted">
                  @
                </span>
                <SettingsInput
                  id="twitterUsername"
                  type="text"
                  value={profile.twitterUsername}
                  disabled
                  className="rounded-none bg-canvas-inset"
                />
              </div>
            </SettingsField>
          </div>
        </SettingsSection>

        <SettingsSection title="Work preferences">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-fg">Open to work</p>
                <p className="text-xs text-fg-muted mt-1">
                  Let recruiters know you're open to opportunities
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfile({ ...profile, openToWork: !profile.openToWork })}
                className={cn(
                  "h-9 w-16 rounded-none border transition-colors cursor-pointer",
                  profile.openToWork
                    ? "bg-accent-emphasis border-accent text-white"
                    : "border-border bg-canvas-inset text-fg-muted hover:border-accent/50"
                )}
              >
                {profile.openToWork ? "Yes" : "No"}
              </button>
            </div>

            <SettingsField label="Work mode" htmlFor="workMode">
              <SettingsInput
                id="workMode"
                type="text"
                value={profile.workMode}
                onChange={(e) =>
                  setProfile({ ...profile, workMode: e.target.value })
                }
                placeholder="Remote, Hybrid, On-site"
              />
            </SettingsField>

            <SettingsField label="Work location" htmlFor="workLocation">
              <SettingsInput
                id="workLocation"
                type="text"
                value={profile.workLocation}
                onChange={(e) =>
                  setProfile({ ...profile, workLocation: e.target.value })
                }
                placeholder="San Francisco, CA / Remote"
              />
            </SettingsField>
          </div>
        </SettingsSection>

        <SettingsSaveBar saved={saved} message="Profile updated successfully" isSaving={isSaving} />
      </form>
    </SettingsPage>
  );
}
