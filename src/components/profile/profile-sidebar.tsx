"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PROFILE_LANGUAGES = [
  { code: "en", label: "English", native: "English (US)" },
  { code: "pt-BR", label: "Português (Brasil)", native: "Brazilian Portuguese" },
  { code: "es", label: "Español", native: "Spanish" },
  { code: "fr", label: "Français", native: "French" },
  { code: "de", label: "Deutsch", native: "German" },
  { code: "it", label: "Italiano", native: "Italian" },
  { code: "ja", label: "日本語", native: "Japanese" },
  { code: "zh-CN", label: "中文 (简体)", native: "Simplified Chinese" },
] as const;

export interface SuggestedConnection {
  id: string;
  username: string;
  name: string;
  avatar: string;
  headline: string;
  degree: string;
}

export interface SuggestedPage {
  id: string;
  name: string;
  followers: string;
  avatar: string;
}

interface ProfileSidebarProps {
  username: string;
  isOwnProfile: boolean;
  nextFromQuery: string;
  suggestedConnections: SuggestedConnection[];
  suggestedPages: SuggestedPage[];
}

export function ProfileSidebar({
  username,
  isOwnProfile,
  nextFromQuery,
  suggestedConnections,
  suggestedPages,
}: ProfileSidebarProps) {
  const [profileLanguage, setProfileLanguage] = useState("English");
  const [showLanguageListbox, setShowLanguageListbox] = useState(false);
  const languageCardRef = useRef<HTMLDivElement>(null);

  const [publicSlug, setPublicSlug] = useState(username);
  const [editingPublicUrl, setEditingPublicUrl] = useState(false);
  const [publicUrlDraft, setPublicUrlDraft] = useState(username);
  const [publicUrlError, setPublicUrlError] = useState<string | null>(null);

  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [followedPageIds, setFollowedPageIds] = useState<string[]>([]);

  useEffect(() => {
    if (!showLanguageListbox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLanguageListbox(false);
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (
        languageCardRef.current &&
        !languageCardRef.current.contains(e.target as Node)
      ) {
        setShowLanguageListbox(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [showLanguageListbox]);

  const handleSelectLanguage = (language: string) => {
    setProfileLanguage(language);
    setShowLanguageListbox(false);
  };

  const handleOpenPublicUrlEdit = () => {
    setPublicUrlDraft(publicSlug);
    setPublicUrlError(null);
    setEditingPublicUrl(true);
  };

  const handleSavePublicUrl = () => {
    const normalized = publicUrlDraft
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (normalized.length < 3) {
      setPublicUrlError("Use at least 3 letters, numbers, or hyphens.");
      return;
    }

    setPublicSlug(normalized);
    setPublicUrlError(null);
    setEditingPublicUrl(false);
  };

  const handleToggleConnect = (personId: string) => {
    setConnectedIds((prev) =>
      prev.includes(personId)
        ? prev.filter((id) => id !== personId)
        : [...prev, personId]
    );
  };

  const handleToggleFollowPage = (pageId: string) => {
    setFollowedPageIds((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

  return (
    <div className="space-y-4">
      <div
        ref={languageCardRef}
        className="relative bg-panel rounded-none border border-border-muted p-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-fg">Profile language</h3>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setShowLanguageListbox((open) => !open)}
              aria-label="Edit profile language"
              aria-haspopup="listbox"
              aria-expanded={showLanguageListbox}
              className={cn(
                "p-1 hover:bg-panel-hover rounded-none transition-colors cursor-pointer",
                showLanguageListbox
                  ? "bg-panel-hover text-fg"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <Octicon name="pencil" className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="text-sm text-fg-muted mt-2">{profileLanguage}</p>

        {showLanguageListbox && (
          <div
            role="listbox"
            aria-label="Select profile language"
            className="primer-scrollbar absolute -inset-x-[1px] top-full z-30 max-h-64 overflow-y-auto rounded-none border border-t-0 border-border-muted bg-panel shadow-xl divide-y divide-border-muted"
          >
            {PROFILE_LANGUAGES.map((lang) => {
              const selected = profileLanguage === lang.label;

              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelectLanguage(lang.label)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer",
                    selected
                      ? "bg-accent/10 text-fg"
                      : "bg-transparent text-fg-muted hover:bg-panel-hover hover:text-fg"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">
                      {lang.label}
                    </p>
                    <p className="truncate text-[11px] text-fg-subtle">
                      {lang.native}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-none border",
                      selected
                        ? "border-accent bg-accent text-white"
                        : "border-border-muted bg-transparent"
                    )}
                  >
                    {selected && <Octicon name="check" className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-panel rounded-none border border-border-muted p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-fg">Public profile &amp; URL</h3>
          {isOwnProfile && !editingPublicUrl && (
            <button
              type="button"
              onClick={handleOpenPublicUrlEdit}
              aria-label="Edit public profile URL"
              className="p-1 hover:bg-panel-hover rounded-none text-fg-muted hover:text-fg transition-colors cursor-pointer"
            >
              <Octicon name="pencil" className="h-4 w-4" />
            </button>
          )}
        </div>

        {editingPublicUrl ? (
          <div className="mt-2 space-y-2">
            <div
              className={cn(
                "flex h-9 items-center rounded-none border bg-canvas-inset focus-within:border-accent",
                publicUrlError ? "border-danger-fg" : "border-border-muted"
              )}
            >
              <span className="shrink-0 border-r border-border-muted px-2 font-mono text-[11px] text-fg-subtle">
                gitflow.dev/in/
              </span>
              <input
                type="text"
                autoFocus
                value={publicUrlDraft}
                onChange={(e) => {
                  setPublicUrlError(null);
                  setPublicUrlDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSavePublicUrl();
                  } else if (e.key === "Escape") {
                    setEditingPublicUrl(false);
                    setPublicUrlError(null);
                  }
                }}
                placeholder={username}
                className="min-w-0 flex-1 bg-transparent px-2 font-mono text-xs text-fg outline-none"
              />
            </div>

            {publicUrlError && (
              <p className="text-[11px] text-danger-fg">{publicUrlError}</p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingPublicUrl(false);
                  setPublicUrlError(null);
                }}
                className="inline-flex h-7 items-center rounded-none border border-border px-2.5 text-[11px] font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePublicUrl}
                className="inline-flex h-7 items-center rounded-none bg-accent-emphasis px-3 text-[11px] font-semibold text-white hover:bg-accent transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 p-2 rounded-none border border-border-muted bg-canvas-inset">
            <p className="text-xs font-mono text-fg-muted truncate">
              gitflow.dev/in/{publicSlug}
            </p>
          </div>
        )}
      </div>

      <div className="bg-panel rounded-none border border-border-muted p-4">
        <h3 className="text-sm font-semibold text-fg mb-3">People also viewed</h3>
        <div className="space-y-3">
          {suggestedConnections.slice(0, 2).map((person) => (
            <Link
              key={person.id}
              href={`/profile?developer=${person.id}${nextFromQuery}`}
              className="flex items-start gap-3 group cursor-pointer"
            >
              <img
                src={person.avatar}
                alt={person.name}
                className="h-12 w-12 rounded-full border border-border-muted object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                  {person.name}
                </p>
                <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                <span className="text-xs text-fg-subtle">{person.degree}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-panel rounded-none border border-border-muted p-4">
        <h3 className="text-sm font-semibold text-fg mb-3">People you may know</h3>
        <div className="space-y-4">
          {suggestedConnections.map((person) => {
            const isConnected = connectedIds.includes(person.id);

            return (
              <div key={person.id} className="flex items-start gap-3">
                <Link
                  href={`/profile?developer=${person.id}${nextFromQuery}`}
                  className="shrink-0"
                >
                  <img
                    src={person.avatar}
                    alt={person.name}
                    className="h-12 w-12 rounded-full border border-border-muted object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/profile?developer=${person.id}${nextFromQuery}`}
                    className="text-sm font-medium text-fg hover:text-accent transition-colors truncate block"
                  >
                    {person.name}
                  </Link>
                  <p className="text-xs text-fg-muted line-clamp-2">{person.headline}</p>
                  <span className="text-xs text-fg-subtle">{person.degree}</span>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleToggleConnect(person.id)}
                    aria-pressed={isConnected}
                    className={cn(
                      "mt-2 h-8 px-3 text-xs font-medium rounded-none w-full transition-colors",
                      isConnected && "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
                    )}
                  >
                    <Octicon
                      name={isConnected ? "check" : "plus"}
                      className="h-3 w-3 mr-1"
                    />
                    {isConnected ? "Connected" : "Connect"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-panel rounded-none border border-border-muted p-4">
        <h3 className="text-sm font-semibold text-fg mb-3">Pages you may like</h3>
        <div className="space-y-3">
          {suggestedPages.map((page) => {
            const isPageFollowed = followedPageIds.includes(page.id);

            return (
              <div key={page.id} className="flex items-start gap-3">
                <img
                  src={page.avatar}
                  alt=""
                  className="h-12 w-12 rounded-none border border-border-muted object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                  <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleToggleFollowPage(page.id)}
                    aria-pressed={isPageFollowed}
                    className={cn(
                      "mt-2 h-8 px-3 text-xs font-medium rounded-none w-full transition-colors",
                      isPageFollowed &&
                        "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
                    )}
                  >
                    {isPageFollowed && <Octicon name="check" className="h-3 w-3 mr-1" />}
                    {isPageFollowed ? "Following" : "Follow"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
        <div className="relative h-48 bg-gradient-to-br from-accent-emphasis/25 via-done-emphasis/15 to-panel flex items-center justify-center">
          <div className="text-center px-4">
            <Octicon name="briefcase" className="h-8 w-8 mx-auto mb-2 text-accent" />
            <p className="text-sm font-semibold text-fg">Premium</p>
            <p className="text-xs mt-1 text-fg-muted">Boost your profile today</p>
          </div>
        </div>
      </div>
    </div>
  );
}
