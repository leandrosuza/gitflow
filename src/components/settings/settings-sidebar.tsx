"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface SettingsCategory {
  title: string;
  items: {
    href: string;
    label: string;
    description?: string;
  }[];
}

const settingsCategories: SettingsCategory[] = [
  {
    title: "General",
    items: [
      { href: "/settings/profile", label: "Profile", description: "Public profile information" },
      { href: "/settings/account", label: "Account", description: "Username, email, password" },
    ],
  },
  {
    title: "Preferences",
    items: [
      { href: "/settings/appearance", label: "Appearance", description: "Theme, layout options" },
      { href: "/settings/notifications", label: "Notifications", description: "Email, push notifications" },
      { href: "/settings/accessibility", label: "Accessibility", description: "Display, keyboard options" },
    ],
  },
  {
    title: "Security",
    items: [
      { href: "/settings/security", label: "Security", description: "Password, 2FA, sessions" },
      { href: "/settings/ssh-keys", label: "SSH and GPG keys", description: "Manage your keys" },
    ],
  },
  {
    title: "Integrations",
    items: [
      { href: "/settings/applications", label: "Applications", description: "Authorized OAuth apps" },
      { href: "/settings/tokens", label: "Personal access tokens", description: "API tokens" },
    ],
  },
];

export function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <div className="sticky top-24 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">Settings</h1>
        <p className="mt-1 text-sm text-fg-muted">Manage your account settings</p>
      </div>

      <nav className="space-y-6">
        {settingsCategories.map((category) => (
          <div key={category.title}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-muted">
              {category.title}
            </h2>
            <ul className="space-y-1">
              {category.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "block rounded-none border-l-2 px-3 py-2 text-sm transition-colors",
                        isActive
                          ? "border-accent bg-panel-hover font-medium text-fg"
                          : "border-transparent text-fg-muted hover:border-border-emphasis hover:bg-panel-hover hover:text-fg"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
