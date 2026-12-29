import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { MobileNav, NavLinks } from "@/components/layout/nav-links";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { UserMenu } from "@/components/layout/user-menu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-muted bg-panel/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link
          href="/feed"
          className="flex shrink-0 items-center whitespace-nowrap transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Logo className="text-lg" />
        </Link>

        <NavLinks />

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <NotificationMenu />
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-border-muted sm:block"
          />
          <UserMenu />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
