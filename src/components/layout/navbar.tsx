import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { NavLinks } from "@/components/layout/nav-links";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { UserMenu } from "@/components/layout/user-menu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/feed" className="transition-opacity hover:opacity-80">
          <Logo className="text-lg" />
        </Link>

        {/* Centered navigation */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <NavLinks />
        </div>

        <div className="flex items-center gap-1.5">
          <NotificationMenu />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
