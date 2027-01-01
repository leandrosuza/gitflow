"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getLevelProgress, type DeveloperLevel } from "@/lib/levels";
import { signOut } from "@/lib/actions/auth";
import { useDismissable } from "@/lib/use-dismissable";
import { cn, safeMediaUrl } from "@/lib/utils";

interface UserMenuProps {
  user: {
    name: string;
    username: string;
    avatar?: string | null;
    xp: number;
    level: DeveloperLevel;
  };
}

const menuItemClass =
  "flex w-full items-center gap-2.5 rounded-none px-3 py-2 text-left text-sm text-fg-muted transition-colors duration-150 hover:bg-panel-hover hover:text-fg focus-visible:outline-none focus-visible:bg-panel-hover focus-visible:text-fg cursor-pointer";

const LEVEL_BADGE_CLASSES: Record<DeveloperLevel, string> = {
  Aprendiz: "bg-panel-hover text-fg-muted border-border-muted",
  Junior: "bg-attention-muted text-attention border-attention/30",
  Pleno: "bg-accent-subtle text-accent border-accent-border",
  Senior: "bg-success-muted text-success-fg border-success-fg/30",
};

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const displayName = user.name;
  const username = user.username;
  const avatarUrl = safeMediaUrl(user.avatar);
  const showAvatar = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);
  const levelInfo = getLevelProgress(user.xp);

  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismissable(ref, open, close);

  return (
    <div ref={ref} className="relative flex items-center">
      <div
        className={cn(
          "flex h-9 items-center rounded-none border border-border-muted bg-bg/70 transition-colors duration-150 hover:border-border",
          open && "border-border"
        )}
      >
        <Link
          href="/profile"
          className="flex h-full items-center gap-2 pl-1.5 pr-2.5 text-sm font-medium text-fg transition-colors duration-150 hover:bg-panel-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent whitespace-nowrap"
        >
          {showAvatar ? (
            <img
              src={avatarUrl!}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="h-6 w-6 shrink-0 rounded-none border border-border-muted bg-panel object-cover"
            />
          ) : (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-none bg-accent-emphasis text-[11px] font-bold text-white">
              {username.slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="hidden max-w-[120px] truncate text-xs font-medium text-fg sm:inline">
            {username}
          </span>
        </Link>

        <span aria-hidden="true" className="h-4 w-px bg-border-muted" />

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Open user menu"
          className={cn(
            "flex h-full w-8 items-center justify-center rounded-none transition-colors duration-150 cursor-pointer",
            "hover:bg-panel-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
            open && "bg-panel-hover"
          )}
        >
          <svg
            viewBox="0 0 16 16"
            className={cn(
              "h-3.5 w-3.5 fill-fg-muted transition-transform duration-150",
              open && "rotate-180"
            )}
            aria-hidden
          >
            <path d="M12.78 5.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 6.28a.75.75 0 0 1 1.06-1.06L8 8.94l3.72-3.72a.75.75 0 0 1 1.06 0Z" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-none border border-border-muted bg-panel shadow-[0_14px_36px_rgba(1,4,9,0.85)] divide-y divide-border-muted/60"
        >
          <div className="px-3.5 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-fg">
                {displayName}
              </p>
              <span
                className={cn(
                  "rounded-none border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0",
                  LEVEL_BADGE_CLASSES[levelInfo.level]
                )}
              >
                {levelInfo.level}
              </span>
            </div>
            <p className="truncate font-mono text-xs text-fg-muted">
              @{username}
            </p>

            <div className="pt-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-fg-muted">
                <span className="font-mono tabular-nums font-medium text-fg">
                  {user.xp.toLocaleString("en-US")} XP
                </span>
                <span className="tabular-nums text-fg-subtle">
                  {levelInfo.nextLevel
                    ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP to ${levelInfo.nextLevel}`
                    : "Top rank"}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-none bg-border-muted">
                <div
                  className="h-full rounded-none bg-success-fg transition-all duration-300"
                  style={{ width: `${levelInfo.percentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-1.5 space-y-0.5">
            <Link
              href="/profile"
              role="menuitem"
              className={menuItemClass}
              onClick={() => setOpen(false)}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4 shrink-0 fill-current"
                aria-hidden
              >
                <path d="M10.561 8.073a6.005 6.005 0 0 1 3.432 5.142.75.75 0 1 1-1.498.07 4.5 4.5 0 0 0-8.99 0 .75.75 0 0 1-1.498-.07 6.004 6.004 0 0 1 3.431-5.142 3.999 3.999 0 1 1 5.123 0ZM10.5 5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" />
              </svg>
              <span>View Profile</span>
            </Link>

            <Link
              href="/settings"
              role="menuitem"
              className={menuItemClass}
              onClick={() => setOpen(false)}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4 shrink-0 fill-current"
                aria-hidden
              >
                <path d="M8 0a8.2 8.2 0 0 1 .701.031C9.444.095 9.99.645 10.162 1.267l.282 1.007a.5.5 0 0 0 .647.345l.964-.346c.611-.22 1.326-.04 1.76.484a8.06 8.06 0 0 1 .7 1.012c.362.587.213 1.309-.281 1.737l-.786.68a.5.5 0 0 0 0 .756l.786.68c.494.428.643 1.15.281 1.737a8.06 8.06 0 0 1-.7 1.012c-.434.524-1.149.704-1.76.484l-.964-.346a.5.5 0 0 0-.647.345l-.282 1.007c-.172.622-.718 1.172-1.461 1.236a8.2 8.2 0 0 1-1.402 0c-.743-.064-1.289-.614-1.461-1.236l-.282-1.007a.5.5 0 0 0-.647-.345l-.964.346c-.611.22-1.326.04-1.76-.484a8.06 8.06 0 0 1-.7-1.012c-.362-.587-.213-1.309.281-1.737l.786-.68a.5.5 0 0 0 0-.756l-.786-.68c-.494-.428-.643-1.15-.281-1.737.21-.34.445-.679.7-1.012.434-.524 1.149-.704 1.76-.484l.964.346a.5.5 0 0 0 .647-.345l.282-1.007C6.01.645 6.556.095 7.299.031A8.2 8.2 0 0 1 8 0ZM8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
              </svg>
              <span>Settings</span>
            </Link>
          </div>

          <div className="p-1.5">
            <form action={signOut}>
              <button
                type="submit"
                role="menuitem"
                className={cn(
                  menuItemClass,
                  "text-danger-fg hover:bg-danger-muted hover:text-danger-fg"
                )}
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-4 w-4 shrink-0 fill-current"
                  aria-hidden
                >
                  <path d="M2 2.75C2 1.784 2.784 1 3.75 1h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 2 13.25Zm10.44 4.5-1.97-1.97a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.97-1.97H6.75a.75.75 0 0 1 0-1.5Z" />
                </svg>
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
