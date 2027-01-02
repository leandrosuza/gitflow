"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import {
  PROFILE_LANGUAGES,
  PROFILE_LIMITS,
  isValidPublicSlug,
  normalizePublicSlug,
} from "@/lib/profile-constants";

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
  initialLanguage: string;
  initialPublicSlug: string;
  isOwnProfile: boolean;
  nextFromQuery: string;
  suggestedConnections?: SuggestedConnection[];
  suggestedPages: SuggestedPage[];
}

export function ProfileSidebar({
  username,
  initialLanguage,
  initialPublicSlug,
  isOwnProfile,
  nextFromQuery,
  suggestedConnections,
  suggestedPages,
}: ProfileSidebarProps) {
  const router = useRouter();
  const [profileLanguage, setProfileLanguage] = useState(initialLanguage);
  const [showLanguageListbox, setShowLanguageListbox] = useState(false);
  const [isSavingLanguage, setIsSavingLanguage] = useState(false);
  const [languageError, setLanguageError] = useState<string | null>(null);
  const [languageSavedNotice, triggerLanguageSaved] = useTimedFlag(2000);
  const languageCardRef = useRef<HTMLDivElement>(null);

  const [publicSlug, setPublicSlug] = useState(initialPublicSlug || username);
  const [editingPublicUrl, setEditingPublicUrl] = useState(false);
  const [publicUrlDraft, setPublicUrlDraft] = useState(initialPublicSlug || username);
  const [isSavingPublicUrl, setIsSavingPublicUrl] = useState(false);
  const [publicUrlError, setPublicUrlError] = useState<string | null>(null);
  const [publicUrlSavedNotice, triggerPublicUrlSaved] = useTimedFlag(2000);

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

  const handleSelectLanguage = async (language: string) => {
    if (isSavingLanguage) return;
    if (language === profileLanguage) {
      setShowLanguageListbox(false);
      return;
    }

    const previous = profileLanguage;
    setProfileLanguage(language);
    setLanguageError(null);
    setShowLanguageListbox(false);
    setIsSavingLanguage(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setProfileLanguage(previous);
        setLanguageError(
          typeof data.error === "string"
            ? data.error
            : "Failed to save profile language.",
        );
        return;
      }
      if (typeof data.language === "string") {
        setProfileLanguage(data.language);
      }
      triggerLanguageSaved();
      router.refresh();
    } catch {
      setProfileLanguage(previous);
      setLanguageError("Failed to save profile language. Please try again.");
    } finally {
      setIsSavingLanguage(false);
    }
  };

  const handleOpenPublicUrlEdit = () => {
    setPublicUrlDraft(publicSlug);
    setPublicUrlError(null);
    setEditingPublicUrl(true);
  };

  const handleSavePublicUrl = async () => {
    if (isSavingPublicUrl) return;
    const normalized = normalizePublicSlug(publicUrlDraft);

    if (!isValidPublicSlug(normalized)) {
      setPublicUrlError(
        `Use ${PROFILE_LIMITS.PUBLIC_SLUG_MIN}–${PROFILE_LIMITS.PUBLIC_SLUG_MAX} lowercase letters, numbers, or single hyphens.`,
      );
      return;
    }

    setIsSavingPublicUrl(true);
    setPublicUrlError(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicSlug: normalized }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setPublicUrlError(
          typeof data.error === "string"
            ? data.error
            : "Failed to save public profile URL.",
        );
        return;
      }
      setPublicSlug(
        typeof data.publicSlug === "string" ? data.publicSlug : normalized,
      );
      setPublicUrlError(null);
      setEditingPublicUrl(false);
      triggerPublicUrlSaved();
      router.refresh();
    } catch {
      setPublicUrlError("Failed to save public profile URL. Please try again.");
    } finally {
      setIsSavingPublicUrl(false);
    }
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
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-sm font-semibold text-fg">Profile language</h3>
            {languageSavedNotice && (
              <span className="inline-flex items-center gap-1 rounded-none bg-success-muted border border-success-border px-1.5 py-0.5 text-[10px] font-medium text-success-fg">
                <Octicon name="check" className="h-2.5 w-2.5" />
                Saved
              </span>
            )}
          </div>
          {isOwnProfile && (
            <button
              type="button"
              disabled={isSavingLanguage}
              onClick={() => setShowLanguageListbox((open) => !open)}
              aria-label="Edit profile language"
              aria-haspopup="listbox"
              aria-expanded={showLanguageListbox}
              className={cn(
                "p-1 hover:bg-panel-hover rounded-none transition-colors cursor-pointer disabled:opacity-50",
                showLanguageListbox
                  ? "bg-panel-hover text-fg"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <Octicon
                name={isSavingLanguage ? "sync" : "pencil"}
                className={cn("h-4 w-4", isSavingLanguage && "animate-spin")}
              />
            </button>
          )}
        </div>

        <p className="text-sm text-fg-muted mt-2">{profileLanguage}</p>
        {languageError && (
          <p className="text-[11px] text-danger-fg mt-1.5">{languageError}</p>
        )}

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
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-sm font-semibold text-fg">Public profile &amp; URL</h3>
            {publicUrlSavedNotice && !editingPublicUrl && (
              <span className="inline-flex items-center gap-1 rounded-none bg-success-muted border border-success-border px-1.5 py-0.5 text-[10px] font-medium text-success-fg">
                <Octicon name="check" className="h-2.5 w-2.5" />
                Saved
              </span>
            )}
          </div>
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
                disabled={isSavingPublicUrl}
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
                className="min-w-0 flex-1 bg-transparent px-2 font-mono text-xs text-fg outline-none disabled:opacity-50"
              />
            </div>

            {publicUrlError && (
              <p className="text-[11px] text-danger-fg">{publicUrlError}</p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSavingPublicUrl}
                onClick={() => {
                  setEditingPublicUrl(false);
                  setPublicUrlError(null);
                }}
                className="inline-flex h-7 items-center rounded-none border border-border px-2.5 text-[11px] font-medium text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSavingPublicUrl}
                onClick={handleSavePublicUrl}
                className="inline-flex h-7 items-center gap-1 rounded-none bg-accent-emphasis px-3 text-[11px] font-semibold text-white hover:bg-accent transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSavingPublicUrl && (
                  <Octicon name="sync" className="h-3 w-3 animate-spin" />
                )}
                {isSavingPublicUrl ? "Saving..." : "Save"}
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
          {suggestedConnections && suggestedConnections.length > 0 ? (
            suggestedConnections.slice(0, 2).map((person) => (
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
            ))
          ) : (
            suggestedPages.slice(0, 2).map((page) => (
              <div key={page.id} className="flex items-start gap-3">
                <img
                  src={page.avatar}
                  alt=""
                  className="h-12 w-12 rounded-none border border-border-muted object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                  <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-panel rounded-none border border-border-muted p-4">
        <h3 className="text-sm font-semibold text-fg mb-3">People you may know</h3>
        <div className="space-y-4">
          {suggestedConnections && suggestedConnections.length > 0 ? (
            suggestedConnections.map((person) => (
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
                </div>
              </div>
            ))
          ) : (
            suggestedPages.slice(0, 2).map((page) => (
              <div key={page.id} className="flex items-start gap-3">
                <img
                  src={page.avatar}
                  alt=""
                  className="h-12 w-12 rounded-none border border-border-muted object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-fg truncate">{page.name}</p>
                  <p className="text-xs text-fg-subtle">{page.followers} followers</p>
                </div>
              </div>
            ))
          )}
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
