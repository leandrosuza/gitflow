"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function SecuritySettingsPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [sessions] = useState([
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
  ]);

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">Security</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Manage your account security and authentication
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Two-Factor Authentication */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Two-factor authentication</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-fg">
                {twoFactorEnabled ? "2FA is enabled" : "2FA is disabled"}
              </p>
              <p className="text-xs text-fg-muted mt-1">
                {twoFactorEnabled
                  ? "Your account is protected with two-factor authentication"
                  : "Add an extra layer of security to your account"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={cn(
                "h-9 rounded-md px-4 text-xs font-semibold transition-colors cursor-pointer",
                twoFactorEnabled
                  ? "border border-border text-fg hover:bg-panel-hover"
                  : "bg-accent-emphasis text-white hover:bg-accent"
              )}
            >
              {twoFactorEnabled ? "Disable" : "Enable"}
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Active sessions</h2>
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-4 rounded-lg bg-canvas-inset p-4"
              >
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 16 16" className="h-5 w-5 fill-fg-muted">
                    <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM3.5 7.5a.5.5 0 0 0 0 1h9a.5.5 0 0 0 0-1h-9Z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-fg">{session.device}</p>
                    <p className="text-xs text-fg-muted">
                      {session.location} · {session.lastActive}
                    </p>
                  </div>
                </div>
                {session.current ? (
                  <span className="rounded-full bg-success-muted px-2.5 py-1 text-xs font-medium text-success-fg">
                    Current
                  </span>
                ) : (
                  <button
                    type="button"
                    className="h-8 rounded-md border border-border px-3 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            Revoke any sessions you don&apos;t recognize to protect your account.
          </p>
        </div>

        {/* Login History */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Recent login history</h2>
          <div className="space-y-3">
            {[
              { time: "Today, 2:30 PM", location: "San Francisco, CA", ip: "192.168.1.1", status: "success" },
              { time: "Yesterday, 9:15 AM", location: "San Francisco, CA", ip: "192.168.1.1", status: "success" },
              { time: "Dec 10, 4:45 PM", location: "San Francisco, CA", ip: "192.168.1.1", status: "success" },
            ].map((login, index) => (
              <div key={index} className="flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="text-fg">{login.time}</p>
                  <p className="text-xs text-fg-muted">
                    {login.location} · {login.ip}
                  </p>
                </div>
                <span className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium",
                  login.status === "success"
                    ? "bg-success-muted text-success-fg"
                    : "bg-danger-muted text-danger-fg"
                )}>
                  {login.status === "success" ? "Success" : "Failed"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <span className={cn(
            "text-sm font-medium transition-opacity",
            saved ? "text-success-fg opacity-100" : "opacity-0"
          )}>
            Security settings saved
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
