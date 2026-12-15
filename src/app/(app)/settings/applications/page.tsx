"use client";

import {
  SettingsPage,
  SettingsComingSoon,
} from "@/components/settings/settings-ui";

export default function ApplicationsSettingsPage() {
  return (
    <SettingsPage
      title="Applications"
      description="Manage authorized OAuth applications"
    >
      <SettingsComingSoon
        icon="organization"
        message="Review and revoke OAuth applications that have access to your account. Application management will be available soon."
      />
    </SettingsPage>
  );
}
