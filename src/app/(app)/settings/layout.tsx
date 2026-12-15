"use client";

import { ReactNode } from "react";
import { SettingsSidebar } from "@/components/settings/settings-sidebar";
import { cn } from "@/lib/utils";

export default function SettingsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex gap-8">
      <aside className="w-64 flex-shrink-0">
        <SettingsSidebar />
      </aside>
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}
