import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { HeaderBreadcrumb, MobileNav } from "@/components/layout/nav-links";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { UserInfo } from "@/components/layout/user-info";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border-muted bg-panel">
      <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Suspense fallback={<span className="h-9 w-9 md:hidden" />}>
            <MobileNav />
          </Suspense>
          <Link
            href="/feed"
            className="flex shrink-0 items-center whitespace-nowrap transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden"
          >
            <Logo className="text-lg" />
          </Link>
          <Suspense
            fallback={
              <span className="hidden text-sm text-fg-subtle md:inline">
                Workspace
              </span>
            }
          >
            <HeaderBreadcrumb />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <NotificationMenu />
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-border-muted sm:block"
          />
          <Suspense fallback={null}>
            <UserInfo />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
