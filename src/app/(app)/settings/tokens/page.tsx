"use client";

import {
  SettingsPage,
  SettingsComingSoon,
} from "@/components/settings/settings-ui";

export default function TokensSettingsPage() {
  return (
    <SettingsPage
      title="Personal access tokens"
      description="Manage your API tokens for programmatic access"
    >
      <SettingsComingSoon
        icon="link"
        message="Create and manage tokens to authenticate with the GitFlow API. Token management will be available soon."
      />
    </SettingsPage>
  );
}
