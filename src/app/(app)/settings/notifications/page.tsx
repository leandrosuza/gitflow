"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function NotificationsSettingsPage() {
  const [notifications, setNotifications] = useState({
    email: {
      pullRequests: true,
      issues: true,
      mentions: true,
      securityAlerts: true,
      weeklyDigest: false,
    },
    push: {
      pullRequests: true,
      issues: true,
      mentions: true,
      securityAlerts: true,
    },
    desktop: {
      pullRequests: false,
      issues: false,
      mentions: true,
      securityAlerts: true,
    },
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const toggleNotification = <C extends keyof typeof notifications>(
    category: C,
    key: string,
  ) => {
    setNotifications((prev) => {
      const section = prev[category] as Record<string, boolean>;
      return {
        ...prev,
        [category]: {
          ...section,
          [key]: !section[key],
        },
      };
    });
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">Notifications</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Configure how you receive notifications
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Email Notifications */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Email notifications</h2>
          <div className="divide-y divide-border-muted/50">
            {Object.entries(notifications.email).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-fg capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-xs text-fg-muted">
                    Receive email notifications for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => toggleNotification('email', key)}
                  className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Push Notifications */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Push notifications</h2>
          <div className="divide-y divide-border-muted/50">
            {Object.entries(notifications.push).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-fg capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-xs text-fg-muted">
                    Receive push notifications for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => toggleNotification('push', key)}
                  className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Desktop Notifications */}
        <div className="rounded-xl border border-border bg-panel p-6">
          <h2 className="text-lg font-semibold text-fg mb-4">Desktop notifications</h2>
          <div className="divide-y divide-border-muted/50">
            {Object.entries(notifications.desktop).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-fg capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-xs text-fg-muted">
                    Show desktop notifications for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => toggleNotification('desktop', key)}
                  className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <span className={cn(
            "text-sm font-medium transition-opacity",
            saved ? "text-success-fg opacity-100" : "opacity-0"
          )}>
            Notification preferences saved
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
