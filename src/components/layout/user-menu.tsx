"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MOCK_USER } from "@/lib/mock/data";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

type ModalTab = "profile" | "settings" | null;

const menuItemClass =
  "flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-left text-sm text-fg-muted transition-colors duration-150 hover:bg-panel-hover hover:text-fg focus-visible:outline-none focus-visible:bg-panel-hover focus-visible:text-fg cursor-pointer";

export function UserMenu() {
  const [open, setOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalTab>(null);

  // Editable Profile state
  const [displayName, setDisplayName] = useState(MOCK_USER.name);
  const [username, setUsername] = useState(MOCK_USER.username);
  const [bio, setBio] = useState(
    "Full-stack engineer building open developer workflows."
  );
  const [profileSaved, setProfileSaved] = useState(false);

  // Editable Settings state
  const [compactFeed, setCompactFeed] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [keyboardShortcuts, setKeyboardShortcuts] = useState(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!activeModal) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [activeModal]);

  const openModal = (tab: Exclude<ModalTab, null>) => {
    setOpen(false);
    setProfileSaved(false);
    setSettingsSaved(false);
    setActiveModal(tab);
  };

  return (
    <div ref={ref} className="relative">
      {/* Square, borderless trigger button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors duration-150 cursor-pointer",
          "hover:bg-panel-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          open && "bg-panel-hover"
        )}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-emphasis text-xs font-bold text-white">
          {username.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden text-sm font-medium text-fg sm:inline">
          {username}
        </span>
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

      {/* Square, borderless dropdown list */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-md bg-panel shadow-[0_14px_36px_rgba(1,4,9,0.85)] divide-y divide-border-muted/60"
        >
          <div className="px-3.5 py-3">
            <p className="truncate text-sm font-semibold text-fg">
              {displayName}
            </p>
            <p className="truncate text-xs text-fg-muted">{MOCK_USER.email}</p>
          </div>

          <div className="p-1.5 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => openModal("profile")}
              className={menuItemClass}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4 shrink-0 fill-current"
                aria-hidden
              >
                <path d="M10.561 8.073a6.005 6.005 0 0 1 3.432 5.142.75.75 0 1 1-1.498.07 4.5 4.5 0 0 0-8.99 0 .75.75 0 0 1-1.498-.07 6.004 6.004 0 0 1 3.431-5.142 3.999 3.999 0 1 1 5.123 0ZM10.5 5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" />
              </svg>
              <span>Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => openModal("settings")}
              className={menuItemClass}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4 shrink-0 fill-current"
                aria-hidden
              >
                <path d="M8 0a8.2 8.2 0 0 1 .701.031C9.444.095 9.99.645 10.162 1.267l.282 1.007a.5.5 0 0 0 .647.345l.964-.346c.611-.22 1.326-.04 1.76.484a8.06 8.06 0 0 1 .7 1.012c.362.587.213 1.309-.281 1.737l-.786.68a.5.5 0 0 0 0 .756l.786.68c.494.428.643 1.15.281 1.737a8.06 8.06 0 0 1-.7 1.012c-.434.524-1.149.704-1.76.484l-.964-.346a.5.5 0 0 0-.647.345l-.282 1.007c-.172.622-.718 1.172-1.461 1.236a8.2 8.2 0 0 1-1.402 0c-.743-.064-1.289-.614-1.461-1.236l-.282-1.007a.5.5 0 0 0-.647-.345l-.964.346c-.611.22-1.326.04-1.76-.484a8.06 8.06 0 0 1-.7-1.012c-.362-.587-.213-1.309.281-1.737l.786-.68a.5.5 0 0 0 0-.756l-.786-.68c-.494-.428-.643-1.15-.281-1.737.21-.34.445-.679.7-1.012.434-.524 1.149-.704 1.76-.484l.964.346a.5.5 0 0 0 .647-.345l.282-1.007C6.01.645 6.556.095 7.299.031A8.2 8.2 0 0 1 8 0ZM8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
              </svg>
              <span>Settings</span>
            </button>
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

      {/* Profile / Settings Modal via Portal so header backdrop-blur does not trap fixed overlay */}
      {activeModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="user-modal-title"
              className="w-full max-w-md overflow-hidden rounded-md bg-panel shadow-[0_24px_64px_rgba(1,4,9,0.9)] divide-y divide-border-muted/60"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openModal("profile")}
                    className={cn(
                      "rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      activeModal === "profile"
                        ? "bg-panel-hover text-fg"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal("settings")}
                    className={cn(
                      "rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      activeModal === "settings"
                        ? "bg-panel-hover text-fg"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    Settings
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  aria-label="Close modal"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 fill-current"
                    aria-hidden
                  >
                    <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              {activeModal === "profile" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfileSaved(true);
                  }}
                  className="space-y-4 p-6"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-accent-emphasis text-base font-bold text-white">
                      {username.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="user-modal-title"
                        className="truncate text-base font-semibold text-fg"
                      >
                        {displayName}
                      </h2>
                      <p className="truncate text-xs text-fg-muted">
                        @{username} · {MOCK_USER.email}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-medium text-fg-muted"
                    >
                      Display name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        setProfileSaved(false);
                      }}
                      className="h-10 w-full rounded-sm bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-username"
                      className="block text-xs font-medium text-fg-muted"
                    >
                      Username
                    </label>
                    <input
                      id="profile-username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setProfileSaved(false);
                      }}
                      className="h-10 w-full rounded-sm bg-canvas-inset px-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-bio"
                      className="block text-xs font-medium text-fg-muted"
                    >
                      Bio
                    </label>
                    <textarea
                      id="profile-bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => {
                        setBio(e.target.value);
                        setProfileSaved(false);
                      }}
                      className="w-full rounded-sm bg-canvas-inset p-3 text-sm text-fg outline-none focus:ring-2 focus:ring-accent resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="text-xs font-medium text-success-fg">
                      {profileSaved ? "Profile updated" : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="h-9 rounded-sm px-3.5 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        className="h-9 rounded-sm bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                      >
                        Save profile
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSettingsSaved(true);
                  }}
                  className="space-y-4 p-6"
                >
                  <div>
                    <h2
                      id="user-modal-title"
                      className="text-base font-semibold text-fg"
                    >
                      Workspace settings
                    </h2>
                    <p className="mt-1 text-xs text-fg-muted">
                      Configure your GitFlow interface and notifications.
                    </p>
                  </div>

                  <div className="divide-y divide-border-muted/50">
                    <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                      <div>
                        <p className="text-sm font-medium text-fg">
                          Compact feed layout
                        </p>
                        <p className="text-xs text-fg-muted">
                          Show denser card spacing across categories
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={compactFeed}
                        onChange={(e) => {
                          setCompactFeed(e.target.checked);
                          setSettingsSaved(false);
                        }}
                        className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                      <div>
                        <p className="text-sm font-medium text-fg">
                          Email notifications
                        </p>
                        <p className="text-xs text-fg-muted">
                          Receive summaries for pull requests and mentions
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={emailNotifications}
                        onChange={(e) => {
                          setEmailNotifications(e.target.checked);
                          setSettingsSaved(false);
                        }}
                        className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                      <div>
                        <p className="text-sm font-medium text-fg">
                          Keyboard shortcuts
                        </p>
                        <p className="text-xs text-fg-muted">
                          Enable quick navigation keys across workspace views
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={keyboardShortcuts}
                        onChange={(e) => {
                          setKeyboardShortcuts(e.target.checked);
                          setSettingsSaved(false);
                        }}
                        className="h-4 w-4 rounded-sm accent-accent-emphasis cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="text-xs font-medium text-success-fg">
                      {settingsSaved ? "Settings saved" : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="h-9 rounded-sm px-3.5 text-xs font-medium text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        className="h-9 rounded-sm bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
                      >
                        Save settings
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
