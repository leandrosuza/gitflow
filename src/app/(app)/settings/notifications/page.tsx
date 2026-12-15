"use client";

import { useState } from "react";
import {
  SettingsPage,
  SettingsSection,
  Toggle,
  SettingsSaveBar,
} from "@/components/settings/settings-ui";

const CHANNELS = [
  { key: "email", title: "Email notifications", verb: "Receive email notifications for" },
  { key: "push", title: "Push notifications", verb: "Receive push notifications for" },
  { key: "desktop", title: "Desktop notifications", verb: "Show desktop notifications for" },
] as const;

const ITEMS = [
  { key: "pullRequests", label: "Pull requests", description: "Activity on pull requests you created or review" },
  { key: "issues", label: "Issues", description: "Activity on issues you created or follow" },
  { key: "mentions", label: "Mentions", description: "When someone mentions you" },
  { key: "securityAlerts", label: "Security alerts", description: "Important security notifications about your account" },
  { key: "weeklyDigest", label: "Weekly digest", description: "A summary of your activity once a week" },
] as const;

type Channel = (typeof CHANNELS)[number]["key"];
type Prefs = Record<string, Record<string, boolean>>;

const initialPrefs: Prefs = {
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
    weeklyDigest: false,
  },
  desktop: {
    pullRequests: false,
    issues: false,
    mentions: true,
    securityAlerts: true,
    weeklyDigest: false,
  },
};

export default function NotificationsSettingsPage() {
  const [prefs, setPrefs] = useState<Prefs>(initialPrefs);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const toggle = (channel: Channel, key: string) => {
    setPrefs((prev) => ({
      ...prev,
      [channel]: { ...prev[channel], [key]: !prev[channel][key] },
    }));
  };

  return (
    <SettingsPage
      title="Notifications"
      description="Configure how you receive notifications"
    >
      <form onSubmit={handleSave} className="space-y-6">
        {CHANNELS.map((channel) => (
          <SettingsSection key={channel.key} title={channel.title}>
            <div className="divide-y divide-border-muted/50">
              {ITEMS.filter((item) => item.key in prefs[channel.key]).map(
                (item) => (
                  <Toggle
                    key={item.key}
                    checked={prefs[channel.key][item.key]}
                    onChange={() => toggle(channel.key, item.key)}
                    label={item.label}
                    description={item.description}
                  />
                )
              )}
            </div>
          </SettingsSection>
        ))}

        <SettingsSaveBar
          saved={saved}
          message="Notification preferences saved"
        />
      </form>
    </SettingsPage>
  );
}
