"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import {
  SettingsPage,
  SettingsSection,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";
import { Octicon } from "@/components/ui/octicon";

const sessions = [
  {
    id: "1",
    device: "Chrome on Windows",
    location: "San Francisco, CA",
    lastActive: "2 hours ago",
    current: true,
  },
  {
    id: "2",
    device: "Safari on iPhone",
    location: "San Francisco, CA",
    lastActive: "1 day ago",
    current: false,
  },
];

const loginHistory = [
  { time: "Today, 2:30 PM", location: "San Francisco, CA", method: "Session cookie", status: "success" },
  { time: "Yesterday, 9:15 AM", location: "San Francisco, CA", method: "Session cookie", status: "success" },
  { time: "Dec 10, 4:45 PM", location: "San Francisco, CA", method: "Session cookie", status: "success" },
];

export default function SecuritySettingsPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [saved, triggerSaved] = useTimedFlag(3000);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaved();
  };

  return (
    <SettingsPage
      title="Security"
      description="Manage your account security and authentication"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection title="Two-factor authentication">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-fg">
                {twoFactorEnabled ? "2FA is enabled" : "2FA is disabled"}
              </p>
              <p className="mt-1 text-xs text-fg-muted">
                {twoFactorEnabled
                  ? "Your account is protected with two-factor authentication"
                  : "Add an extra layer of security to your account"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={cn(
                "h-9 shrink-0 rounded-none px-4 text-xs font-semibold transition-colors cursor-pointer",
                twoFactorEnabled
                  ? "border border-border text-fg hover:bg-panel-hover"
                  : "bg-accent-emphasis text-white hover:bg-accent"
              )}
            >
              {twoFactorEnabled ? "Disable" : "Enable"}
            </button>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Active sessions"
          description="Revoke any sessions you don't recognize to protect your account."
        >
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-4 rounded-none bg-canvas-inset p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Octicon name="person" className="h-5 w-5 shrink-0 text-fg-muted" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">
                      {session.device}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {session.location} · {session.lastActive}
                    </p>
                  </div>
                </div>
                {session.current ? (
                  <span className="shrink-0 rounded-none bg-success-muted px-2.5 py-1 text-xs font-medium text-success-fg">
                    Current
                  </span>
                ) : (
                  <button
                    type="button"
                    className="h-8 shrink-0 rounded-none border border-border px-3 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </SettingsSection>

        <SettingsSection title="Recent login history">
          <div className="divide-y divide-border-muted/50">
            {loginHistory.map((login, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="text-fg">{login.time}</p>
                  <p className="text-xs text-fg-muted">
                    {login.location} · {login.method}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-none px-2.5 py-1 text-xs font-medium",
                    login.status === "success"
                      ? "bg-success-muted text-success-fg"
                      : "bg-danger-muted text-danger-fg"
                  )}
                >
                  {login.status === "success" ? "Success" : "Failed"}
                </span>
              </div>
            ))}
          </div>
        </SettingsSection>

        <SettingsSaveBar saved={saved} message="Security settings saved" />
      </form>
    </SettingsPage>
  );
}
