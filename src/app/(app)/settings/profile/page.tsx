"use client";

import { useState } from "react";
import {
  SettingsPage,
  SettingsSection,
  SettingsField,
  SettingsInput,
  SettingsTextarea,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";
import { useTimedFlag } from "@/lib/use-timed-flag";

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState({
    displayName: "Alex Developer",
    username: "alexdev",
    bio: "Full-stack engineer building open developer workflows.",
    location: "San Francisco, CA",
    website: "https://alexdev.io",
    company: "Tech Corp",
  });

  const [saved, triggerSaved] = useTimedFlag(3000);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaved();
  };

  return (
    <SettingsPage
      title="Profile"
      description="Manage your public profile information"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection title="Avatar">
          <div className="flex items-start gap-6">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-none bg-accent-emphasis text-2xl font-bold text-white">
              {profile.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="h-9 rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                >
                  Upload new avatar
                </button>
                <button
                  type="button"
                  className="h-9 rounded-none border border-border px-4 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <p className="text-xs text-fg-muted">
                Max file size: 1MB. Allowed formats: JPG, PNG, GIF.
              </p>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Public profile">
          <div className="space-y-4">
            <SettingsField label="Display name" htmlFor="display-name">
              <SettingsInput
                id="display-name"
                type="text"
                value={profile.displayName}
                onChange={(e) =>
                  setProfile({ ...profile, displayName: e.target.value })
                }
              />
            </SettingsField>

            <SettingsField
              label="Username"
              htmlFor="username"
              hint="Your username is visible to other users and used in your profile URL."
            >
              <div className="flex">
                <span className="flex items-center rounded-none border border-r-0 border-border bg-canvas-inset px-3 text-sm text-fg-muted">
                  @
                </span>
                <SettingsInput
                  id="username"
                  type="text"
                  value={profile.username}
                  onChange={(e) =>
                    setProfile({ ...profile, username: e.target.value })
                  }
                  className="rounded-none"
                />
              </div>
            </SettingsField>

            <SettingsField
              label="Bio"
              htmlFor="bio"
              hint={`${profile.bio.length}/160 characters`}
            >
              <SettingsTextarea
                id="bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                maxLength={160}
              />
            </SettingsField>

            <SettingsField label="Location" htmlFor="location">
              <SettingsInput
                id="location"
                type="text"
                value={profile.location}
                onChange={(e) =>
                  setProfile({ ...profile, location: e.target.value })
                }
              />
            </SettingsField>

            <SettingsField label="Website" htmlFor="website">
              <SettingsInput
                id="website"
                type="url"
                value={profile.website}
                onChange={(e) =>
                  setProfile({ ...profile, website: e.target.value })
                }
                placeholder="https://example.com"
              />
            </SettingsField>

            <SettingsField label="Company" htmlFor="company">
              <SettingsInput
                id="company"
                type="text"
                value={profile.company}
                onChange={(e) =>
                  setProfile({ ...profile, company: e.target.value })
                }
              />
            </SettingsField>
          </div>
        </SettingsSection>

        <SettingsSaveBar saved={saved} message="Profile updated successfully" />
      </form>
    </SettingsPage>
  );
}
