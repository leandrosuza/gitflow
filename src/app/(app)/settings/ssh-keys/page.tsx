"use client";

import {
  SettingsPage,
  SettingsComingSoon,
} from "@/components/settings/settings-ui";

export default function SSHKeysSettingsPage() {
  return (
    <SettingsPage
      title="SSH and GPG keys"
      description="Manage your SSH and GPG keys for secure authentication"
    >
      <SettingsComingSoon
        icon="lock"
        message="Add SSH and GPG keys to authenticate git operations and sign commits. Key management will be available soon."
      />
    </SettingsPage>
  );
}
