"use client";

import { useState } from "react";
import {
  SettingsPage,
  SettingsSection,
  SettingsField,
  SettingsInput,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";
import { Octicon } from "@/components/ui/octicon";
import { useTimedFlag } from "@/lib/use-timed-flag";

export default function AccountSettingsPage() {
  const [email, setEmail] = useState("");
  const [emailVerified] = useState(true);
  const [saved, triggerSaved] = useTimedFlag(3000);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaved();
  };

  return (
    <SettingsPage
      title="Account"
      description="Manage your account credentials and email"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection title="Email address">
          <div className="space-y-4">
            <SettingsField label="Email address" htmlFor="email">
              <SettingsInput
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
              />
            </SettingsField>

            <div className="flex items-center gap-2">
              {emailVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-none bg-success-muted px-2.5 py-1 text-xs font-medium text-success-fg">
                  <Octicon name="check" className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : (
                <button
                  type="button"
                  className="h-8 rounded-none border border-border px-3 text-xs font-medium text-fg transition-colors hover:bg-panel-hover cursor-pointer"
                >
                  Verify email
                </button>
              )}
            </div>

            <p className="text-xs text-fg-muted">
              We&apos;ll send account notifications to this email address.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection title="Password">
          <div className="space-y-4">
            <SettingsField label="Current password" htmlFor="current-password">
              <SettingsInput
                id="current-password"
                type="password"
                autoComplete="current-password"
              />
            </SettingsField>

            <SettingsField label="New password" htmlFor="new-password">
              <SettingsInput
                id="new-password"
                type="password"
                autoComplete="new-password"
              />
            </SettingsField>

            <SettingsField
              label="Confirm new password"
              htmlFor="confirm-password"
            >
              <SettingsInput
                id="confirm-password"
                type="password"
                autoComplete="new-password"
              />
            </SettingsField>

            <p className="text-xs text-fg-muted">
              Make sure your password is at least 8 characters and includes a
              mix of letters, numbers, and symbols.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Danger zone"
          description="Once you delete your account, there is no going back. Please be certain."
          danger
        >
          <button
            type="button"
            className="h-9 rounded-none border border-danger-border px-4 text-xs font-medium text-danger-fg transition-colors hover:bg-danger-muted cursor-pointer"
          >
            Delete account
          </button>
        </SettingsSection>

        <SettingsSaveBar
          saved={saved}
          message="Account updated successfully"
        />
      </form>
    </SettingsPage>
  );
}
