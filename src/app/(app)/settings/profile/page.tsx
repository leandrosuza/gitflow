"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState({
    displayName: "Alex Developer",
    username: "alexdev",
    bio: "Full-stack engineer building open developer workflows.",
    location: "San Francisco, CA",
    website: "https://alexdev.io",
    company: "Tech Corp",
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">Profile</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Manage your public profile information
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar Section */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Avatar</h2>
          <div className="flex items-start gap-6">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-accent-emphasis text-2xl font-bold text-white">
              {profile.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <button
                  type="button"
                  className="h-9 rounded-md bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                >
                  Upload new avatar
                </button>
                <button
                  type="button"
                  className="ml-2 h-9 rounded-md border border-border px-4 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  Remove current avatar
                </button>
              </div>
              <p className="text-xs text-fg-muted">
                Max file size: 1MB. Allowed formats: JPG, PNG, GIF.
              </p>
            </div>
          </div>
        </div>

        {/* Public Profile */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Public profile</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="display-name" className="block text-sm font-medium text-fg">
                Display name
              </label>
              <input
                id="display-name"
                type="text"
                value={profile.displayName}
                onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-sm font-medium text-fg">
                Username
              </label>
              <div className="flex">
                <span className="flex items-center rounded-l-md border border-r-0 border-border bg-canvas-inset px-3 text-sm text-fg-muted">
                  @
                </span>
                <input
                  id="username"
                  type="text"
                  value={profile.username}
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  className="h-10 flex-1 rounded-r-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <p className="text-xs text-fg-muted">
                Your username is visible to other users and used in your profile URL.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bio" className="block text-sm font-medium text-fg">
                Bio
              </label>
              <textarea
                id="bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full rounded-md bg-canvas-inset p-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent resize-none"
                maxLength={160}
              />
              <p className="text-xs text-fg-muted">
                {profile.bio.length}/160 characters
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="location" className="block text-sm font-medium text-fg">
                Location
              </label>
              <input
                id="location"
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="website" className="block text-sm font-medium text-fg">
                Website
              </label>
              <input
                id="website"
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="company" className="block text-sm font-medium text-fg">
                Company
              </label>
              <input
                id="company"
                type="text"
                value={profile.company}
                onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <span className={cn(
            "text-sm font-medium transition-opacity",
            saved ? "text-success-fg opacity-100" : "opacity-0"
          )}>
            Profile updated successfully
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
