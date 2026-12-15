"use client";

import {
  SettingsPage,
  SettingsComingSoon,
} from "@/components/settings/settings-ui";

export default function AccessibilitySettingsPage() {
  return (
    <SettingsPage
      title="Accessibility"
      description="Configure display and keyboard options for better accessibility"
    >
      <SettingsComingSoon
        icon="eye"
        message="Adjust contrast, text size, keyboard shortcuts and more to make GitFlow easier to use. Accessibility settings will be available soon."
      />
    </SettingsPage>
  );
}
