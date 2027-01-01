import type { OcticonName } from "@/components/ui/octicon";

export interface NavItem {
  href: string;
  label: string;
  icon: OcticonName;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/feed", label: "Feed", icon: "home" },
  { href: "/projects", label: "Projects", icon: "repo" },
  { href: "/developers", label: "Developers", icon: "people" },
  { href: "/tasks", label: "Tasks", icon: "checklist" },
  { href: "/jobs", label: "Jobs", icon: "briefcase" },
  { href: "/organizations", label: "Organizations", icon: "organization" },
  { href: "/marketplace", label: "Marketplace", icon: "package" },
];

export function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
