"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function AccountSettingsPage() {
  const [email, setEmail] = useState("alex@example.com");
  const [emailVerified, setEmailVerified] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">Account</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Manage your account credentials and email
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Email Section */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Email address</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-fg">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="flex items-center gap-2">
              {emailVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-muted px-2.5 py-1 text-xs font-medium text-success-fg">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
                    <path d="M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm3.78-9.72a.75.75 0 0 0-1.06-1.06L6.75 9.19 5.28 7.72a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l4.5-4.5Z" />
                  </svg>
                  Verified
                </span>
              ) : (
                <button
                  type="button"
                  className="h-8 rounded-md border border-border px-3 text-xs font-medium text-fg transition-colors hover:bg-panel-hover cursor-pointer"
                >
                  Verify email
                </button>
              )}
            </div>

            <p className="text-xs text-fg-muted">
              We&apos;ll send account notifications to this email address.
            </p>
          </div>
        </div>

        {/* Password Section */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Password</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="current-password" className="block text-sm font-medium text-fg">
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-password" className="block text-sm font-medium text-fg">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirm-password" className="block text-sm font-medium text-fg">
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type="password"
                className="h-10 w-full rounded-md bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <p className="text-xs text-fg-muted">
              Make sure your password is at least 8 characters and includes a mix of letters, numbers, and symbols.
            </p>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="rounded-xl border border-danger-border/50 bg-panel p-6">
          <h2 className="text-lg font-semibold text-danger-fg mb-2">Danger zone</h2>
          <p className="text-sm text-fg-muted mb-4">
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <button
            type="button"
            className="h-9 rounded-md border border-danger-border px-4 text-xs font-medium text-danger-fg transition-colors hover:bg-danger-muted cursor-pointer"
          >
            Delete account
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <span className={cn(
            "text-sm font-medium transition-opacity",
            saved ? "text-success-fg opacity-100" : "opacity-0"
          )}>
            Account updated successfully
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
