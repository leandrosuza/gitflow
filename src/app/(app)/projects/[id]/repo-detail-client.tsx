"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BackButton } from "@/components/ui/back-button";
import { FileTree, type FileTreeNode } from "@/components/projects/file-tree";
import { MarkdownContent } from "@/components/projects/markdown-content";
import { signOut } from "@/lib/actions/auth";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { cn, safeExternalUrl } from "@/lib/utils";

interface GitHubRepoData {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
  updated_at: string;
  created_at: string;
  visibility: string;
  private: boolean;
  topics: string[];
  homepage: string | null;
  owner: {
    login: string;
    avatar_url: string;
  };
}

interface ActiveFileData {
  content: string | null;
  size: number;
  name: string;
  path: string;
  htmlUrl: string | null;
  isBinary: boolean;
  isTooLarge: boolean;
}

interface RepoDetailPageProps {
  repo: GitHubRepoData;
  files: FileTreeNode[];
  initialPath: string | null;
  initialFile: ActiveFileData | null;
  initialFileError: string | null;
  initialStarred: boolean;
}

const MARKDOWN_FILE_RE = /\.(md|markdown)$/i;
const MAX_LINE_NUMBER_LINES = 2500;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function syncUrlPath(owner: string, filePath: string | null) {
  if (typeof window === "undefined") return;
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set("owner", owner);
  if (filePath) {
    nextUrl.searchParams.set("path", filePath);
  } else {
    nextUrl.searchParams.delete("path");
  }
  window.history.replaceState(null, "", `${nextUrl.pathname}${nextUrl.search}`);
}

export default function RepoDetailPage({
  repo,
  files,
  initialPath,
  initialFile,
  initialFileError,
  initialStarred,
}: RepoDetailPageProps) {
  const [selectedPath, setSelectedPath] = useState<string | null>(initialPath);
  const [activeFile, setActiveFile] = useState<ActiveFileData | null>(
    initialFile,
  );
  const [fileError, setFileError] = useState<string | null>(initialFileError);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [viewMode, setViewMode] = useState<"preview" | "raw">("preview");
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [liveRepo, setLiveRepo] = useState<GitHubRepoData>(repo);
  const [starred, setStarred] = useState(initialStarred);
  const [starCount, setStarCount] = useState(repo.stargazers_count);
  const [isTogglingStar, setIsTogglingStar] = useState(false);
  const [starError, setStarError] = useState<{
    message: string;
    needsReconnect: boolean;
  } | null>(null);
  const [copied, triggerCopied] = useTimedFlag(1800);

  const requestIdRef = useRef(0);
  const isTogglingStarRef = useRef(false);

  useEffect(() => {
    let activeController: AbortController | null = null;
    let isMounted = true;

    async function refreshRepoDetails() {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      try {
        const response = await fetch(
          `/api/repo/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!response.ok || !isMounted) return;

        const data = (await response.json()) as Partial<GitHubRepoData> & {
          starred?: boolean;
        };
        if (!isMounted) return;

        setLiveRepo((prev) => ({
          ...prev,
          description:
            data.description !== undefined ? data.description : prev.description,
          language: data.language !== undefined ? data.language : prev.language,
          html_url: data.html_url ?? prev.html_url,
          stargazers_count:
            typeof data.stargazers_count === "number"
              ? data.stargazers_count
              : prev.stargazers_count,
          forks_count:
            typeof data.forks_count === "number"
              ? data.forks_count
              : prev.forks_count,
          open_issues_count:
            typeof data.open_issues_count === "number"
              ? data.open_issues_count
              : prev.open_issues_count,
          pushed_at: data.pushed_at ?? prev.pushed_at,
          updated_at: data.updated_at ?? prev.updated_at,
          created_at: data.created_at ?? prev.created_at,
          visibility: data.visibility ?? prev.visibility,
          private: typeof data.private === "boolean" ? data.private : prev.private,
          topics: Array.isArray(data.topics) ? data.topics : prev.topics,
          homepage: data.homepage !== undefined ? data.homepage : prev.homepage,
          owner: data.owner ?? prev.owner,
        }));

        if (!isTogglingStarRef.current) {
          if (typeof data.stargazers_count === "number") {
            setStarCount(data.stargazers_count);
          }
          if (typeof data.starred === "boolean") {
            setStarred(data.starred);
          }
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    const handleFocusOrShow = () => {
      void refreshRepoDetails();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshRepoDetails();
      }
    };

    void refreshRepoDetails();
    window.addEventListener("focus", handleFocusOrShow);
    window.addEventListener("pageshow", handleFocusOrShow);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      activeController?.abort();
      window.removeEventListener("focus", handleFocusOrShow);
      window.removeEventListener("pageshow", handleFocusOrShow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [repo.name, repo.owner.login]);

  const safeHomepageUrl = safeExternalUrl(liveRepo.homepage);
  const safeRepoUrl = safeExternalUrl(liveRepo.html_url);
  const safeOwnerAvatar = safeExternalUrl(liveRepo.owner.avatar_url);
  const safeActiveFileUrl = safeExternalUrl(activeFile?.htmlUrl);

  const displayName =
    activeFile?.name ||
    (selectedPath ? selectedPath.split("/").pop() || selectedPath : "");
  const isMarkdown = Boolean(displayName && MARKDOWN_FILE_RE.test(displayName));

  const activeContent = activeFile?.content ?? null;
  const codeLines = useMemo(() => {
    if (activeContent === null) return [];
    return activeContent.split(/\r?\n/);
  }, [activeContent]);

  const loadFileByPath = useCallback(
    async (filePath: string, fallbackMeta?: { name: string; size: number; html_url: string | null }) => {
      const currentRequestId = ++requestIdRef.current;

      setSelectedPath(filePath);
      setFileError(null);
      setIsLoadingFile(true);
      setViewMode(MARKDOWN_FILE_RE.test(filePath) ? "preview" : "raw");
      setMobileTreeOpen(false);
      syncUrlPath(repo.owner.login, filePath);

      if (fallbackMeta) {
        setActiveFile({
          content: null,
          size: fallbackMeta.size,
          name: fallbackMeta.name,
          path: filePath,
          htmlUrl: fallbackMeta.html_url,
          isBinary: false,
          isTooLarge: false,
        });
      }

      try {
        const response = await fetch(
          `/api/repo/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/file?path=${encodeURIComponent(filePath)}`,
          { cache: "no-store" },
        );

        if (currentRequestId !== requestIdRef.current) return;

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(payload?.error || "Failed to load file");
        }

        const data = (await response.json()) as ActiveFileData;
        if (currentRequestId !== requestIdRef.current) return;
        setActiveFile(data);
      } catch (error) {
        if (currentRequestId !== requestIdRef.current) return;
        setActiveFile(null);
        setFileError(
          error instanceof Error ? error.message : "Failed to load file",
        );
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoadingFile(false);
        }
      }
    },
    [repo.name, repo.owner.login],
  );

  const handleFileClick = useCallback(
    (file: FileTreeNode) => {
      if (file.type === "dir") return;
      void loadFileByPath(file.path, {
        name: file.name,
        size: file.size,
        html_url: file.html_url,
      });
    },
    [loadFileByPath],
  );

  const handleExpandDir = useCallback(
    async (dirPath: string): Promise<FileTreeNode[]> => {
      const response = await fetch(
        `/api/repo/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/contents?path=${encodeURIComponent(dirPath)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to load directory");
      }

      const contents = (await response.json()) as FileTreeNode[];
      return Array.isArray(contents) ? contents : [];
    },
    [repo.name, repo.owner.login],
  );

  const handleCopyContent = async () => {
    if (!activeFile?.content) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      triggerCopied();
    } catch (error) {
      console.error("Failed to copy file content:", error);
    }
  };

  const handleToggleStar = async () => {
    if (isTogglingStar) return;
    const nextStarred = !starred;
    const prevStarred = starred;
    const prevCount = starCount;

    setStarError(null);
    isTogglingStarRef.current = true;
    setIsTogglingStar(true);
    setStarred(nextStarred);
    setStarCount((count) => Math.max(0, count + (nextStarred ? 1 : -1)));

    try {
      const response = await fetch(
        `/api/repo/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/star`,
        {
          method: nextStarred ? "PUT" : "DELETE",
          cache: "no-store",
        },
      );

      const payload = (await response.json().catch(() => null)) as {
        starred?: boolean;
        stargazersCount?: number | null;
        error?: string;
        code?: string;
      } | null;

      if (!response.ok) {
        setStarred(prevStarred);
        setStarCount(prevCount);
        setStarError({
          message: payload?.error || "Could not update star on GitHub.",
          needsReconnect: payload?.code === "missing_scope",
        });
        return;
      }

      if (typeof payload?.starred === "boolean") {
        setStarred(payload.starred);
      }
      if (typeof payload?.stargazersCount === "number") {
        setStarCount(payload.stargazersCount);
        setLiveRepo((prev) => ({
          ...prev,
          stargazers_count: payload.stargazersCount as number,
        }));
      }
    } catch {
      setStarred(prevStarred);
      setStarCount(prevCount);
      setStarError({
        message: "Network error while updating star on GitHub.",
        needsReconnect: false,
      });
    } finally {
      isTogglingStarRef.current = false;
      setIsTogglingStar(false);
    }
  };

  const currentRepoReturnPath = `/projects/${encodeURIComponent(repo.name)}?owner=${encodeURIComponent(repo.owner.login)}${selectedPath ? `&path=${encodeURIComponent(selectedPath)}` : ""}`;
  const ownerProfileHref = `/profile?developer=${encodeURIComponent(repo.owner.login)}&from=${encodeURIComponent(currentRepoReturnPath)}`;
  const lastUpdatedDate = liveRepo.pushed_at || liveRepo.updated_at;

  const breadcrumbs = selectedPath ? selectedPath.split("/") : [];

  return (
    <div className="space-y-5">
      {/* Cohesive Repository Header */}
      <header className="rounded-none border border-border-muted bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-muted px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <BackButton
              fallbackHref="/projects"
              fallbackLabel="Back to Projects"
              showLabel={false}
              ariaLabel="Back"
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-border-muted bg-bg text-fg-muted hover:border-border hover:text-fg"
            />
            <Octicon name="repo" className="h-4 w-4 shrink-0 text-fg-muted" />
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <Link
                href={ownerProfileHref}
                className="shrink-0 text-fg-muted transition-colors hover:text-accent-hover"
              >
                {repo.owner.login}
              </Link>
              <span className="text-fg-subtle">/</span>
              <span className="truncate font-semibold text-fg">
                {repo.name}
              </span>
            </div>
            <Badge className="shrink-0 border border-border-muted bg-bg text-[11px] font-medium text-fg-muted">
              {liveRepo.private ? "Private" : "Public"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isTogglingStar}
              aria-pressed={starred}
              onClick={() => void handleToggleStar()}
              className={cn(
                "gap-1.5",
                starred && "border-accent-border bg-accent-subtle text-accent-hover",
              )}
            >
              <Octicon
                name={starred ? "star" : "starOutline"}
                className={cn(
                  "h-3.5 w-3.5",
                  starred ? "text-amber-400" : "text-fg-muted",
                )}
              />
              <span>{starred ? "Starred" : "Star"}</span>
              <span className="ml-0.5 border-l border-border-muted pl-1.5 tabular-nums text-fg-muted">
                {starCount.toLocaleString("en-US")}
              </span>
            </Button>
            {safeHomepageUrl && (
              <a
                href={safeHomepageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <Octicon name="link" className="h-3.5 w-3.5" />
                  Live
                </Button>
              </a>
            )}
            {safeRepoUrl && (
              <a href={safeRepoUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <Octicon name="repo" className="h-3.5 w-3.5" />
                  GitHub
                </Button>
              </a>
            )}
          </div>
        </div>

        {starError && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-muted bg-danger/10 px-4 py-2 text-xs text-fg">
            <span className="inline-flex items-center gap-1.5">
              <Octicon name="alert" className="h-3.5 w-3.5 shrink-0 text-danger" />
              {starError.message}
            </span>
            {starError.needsReconnect && (
              <form action={signOut}>
                <button
                  type="submit"
                  className="cursor-pointer font-semibold text-accent-hover hover:underline"
                >
                  Reconnect GitHub
                </button>
              </form>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 px-4 py-3.5">
          {liveRepo.description && (
            <p className="max-w-3xl text-sm leading-relaxed text-fg-muted">
              {liveRepo.description}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-fg-muted">
              {liveRepo.language && (
                <span className="inline-flex items-center gap-1.5 font-medium text-fg">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
                  {liveRepo.language}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Octicon
                  name={starred ? "star" : "starOutline"}
                  className={cn(
                    "h-3.5 w-3.5",
                    starred ? "text-amber-400" : "text-fg-subtle",
                  )}
                />
                {starCount.toLocaleString("en-US")} stars
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Octicon
                  name="repoForked"
                  className="h-3.5 w-3.5 text-fg-subtle"
                />
                {liveRepo.forks_count.toLocaleString("en-US")} forks
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Octicon
                  name="issueOpened"
                  className="h-3.5 w-3.5 text-fg-subtle"
                />
                {liveRepo.open_issues_count.toLocaleString("en-US")} issues
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Octicon
                  name="calendar"
                  className="h-3.5 w-3.5 text-fg-subtle"
                />
                Updated {formatDate(lastUpdatedDate)}
              </span>
            </div>

            {liveRepo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {liveRepo.topics.slice(0, 6).map((topic) => (
                  <Badge
                    key={topic}
                    className="border border-border-muted bg-bg text-[11px] font-medium text-accent-hover"
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile File Tree Toggle */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setMobileTreeOpen((prev) => !prev)}
          className="w-full justify-between"
        >
          <span className="inline-flex items-center gap-2">
            <Octicon name="fileDirectory" className="h-4 w-4 text-accent" />
            {mobileTreeOpen ? "Hide files" : "Browse files"}
          </span>
          <Octicon
            name="chevronRight"
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              mobileTreeOpen && "rotate-90",
            )}
          />
        </Button>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          className={cn(
            "space-y-4 lg:sticky lg:top-20 lg:self-start",
            mobileTreeOpen ? "block" : "hidden lg:block",
          )}
        >
          <FileTree
            key={repo.full_name}
            files={files}
            selectedPath={selectedPath}
            onFileClick={handleFileClick}
            onExpandDir={handleExpandDir}
          />

          <div className="rounded-none border border-border-muted bg-panel p-4">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
              Owner
            </h3>
            <div className="mb-3 flex items-center gap-3">
              {safeOwnerAvatar ? (
                <img
                  src={safeOwnerAvatar}
                  alt={repo.owner.login}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-border-muted object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border-muted bg-bg text-fg-muted">
                  <Octicon name="person" className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-fg">
                  {repo.owner.login}
                </p>
                <p className="truncate text-xs text-fg-muted">
                  @{repo.owner.login}
                </p>
              </div>
            </div>

            <Link href={ownerProfileHref} className="block">
              <Button variant="secondary" size="sm" className="w-full gap-1.5">
                <Octicon name="person" className="h-3.5 w-3.5" />
                View Profile
              </Button>
            </Link>

            <div className="mt-4 space-y-2 border-t border-border-muted pt-3 text-xs text-fg-muted">
              <div className="flex justify-between gap-2">
                <span>Created</span>
                <span className="tabular-nums text-fg">
                  {formatDate(liveRepo.created_at)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Updated</span>
                <span className="tabular-nums text-fg">
                  {formatDate(lastUpdatedDate)}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Full-Width Viewer Column */}
        <section className="min-w-0 space-y-3">
          {selectedPath && (
            <nav
              aria-label="File path"
              className="flex flex-wrap items-center gap-1 rounded-none border border-border-muted bg-panel px-3 py-2 text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedPath(null);
                  setActiveFile(null);
                  setFileError(null);
                  syncUrlPath(repo.owner.login, null);
                }}
                className="font-semibold text-accent-hover hover:underline"
              >
                {repo.name}
              </button>
              {breadcrumbs.map((segment, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <Fragment key={`${segment}-${index}`}>
                    <span className="text-fg-subtle">/</span>
                    <span
                      className={cn(
                        isLast
                          ? "font-semibold text-fg"
                          : "text-fg-muted",
                      )}
                    >
                      {segment}
                    </span>
                  </Fragment>
                );
              })}
            </nav>
          )}

          {selectedPath ? (
            <div className="overflow-hidden rounded-none border border-border-muted bg-panel">
              {/* Viewer Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-muted bg-canvas-inset px-3 py-2">
                <div className="flex min-w-0 items-center gap-2 text-xs">
                  <Octicon
                    name={isMarkdown ? "book" : "fileCode"}
                    className="h-4 w-4 shrink-0 text-fg-muted"
                  />
                  <span className="truncate font-mono font-semibold text-fg">
                    {displayName}
                  </span>
                  {activeFile && !isLoadingFile && (
                    <>
                      <span className="text-border">·</span>
                      <span className="shrink-0 tabular-nums text-fg-muted">
                        {formatFileSize(activeFile.size)}
                      </span>
                      {activeFile.content !== null && (
                        <>
                          <span className="text-border">·</span>
                          <span className="shrink-0 tabular-nums text-fg-muted">
                            {codeLines.length.toLocaleString("en-US")} lines
                          </span>
                        </>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {isMarkdown && activeFile?.content !== null && !isLoadingFile && (
                    <div className="flex border border-border-muted bg-bg">
                      <button
                        type="button"
                        onClick={() => setViewMode("preview")}
                        className={cn(
                          "px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider transition-colors",
                          viewMode === "preview"
                            ? "bg-accent-subtle text-accent-hover"
                            : "text-fg-muted hover:text-fg",
                        )}
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("raw")}
                        className={cn(
                          "border-l border-border-muted px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider transition-colors",
                          viewMode === "raw"
                            ? "bg-accent-subtle text-accent-hover"
                            : "text-fg-muted hover:text-fg",
                        )}
                      >
                        Raw
                      </button>
                    </div>
                  )}

                  {activeFile?.content !== null &&
                    activeFile?.content !== undefined &&
                    activeFile.content.length > 0 &&
                    !isLoadingFile && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleCopyContent()}
                        className="h-7 gap-1.5 px-2.5 text-[11px]"
                      >
                        <Octicon
                          name={copied ? "check" : "copy"}
                          className="h-3.5 w-3.5"
                        />
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    )}

                  {safeActiveFileUrl && (
                    <a
                      href={safeActiveFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="h-7 gap-1.5 px-2.5 text-[11px]"
                      >
                        <Octicon name="link" className="h-3.5 w-3.5" />
                        GitHub
                      </Button>
                    </a>
                  )}
                </div>
              </div>

              {/* Viewer Body */}
              {isLoadingFile ? (
                <div className="space-y-2.5 p-5" aria-busy="true">
                  <div className="h-3.5 w-2/5 animate-pulse bg-border-muted" />
                  <div className="h-3.5 w-4/5 animate-pulse bg-border-muted" />
                  <div className="h-3.5 w-3/5 animate-pulse bg-border-muted" />
                  <div className="h-3.5 w-11/12 animate-pulse bg-border-muted" />
                  <div className="h-3.5 w-1/2 animate-pulse bg-border-muted" />
                </div>
              ) : fileError ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <Octicon name="alert" className="h-6 w-6 text-danger" />
                  <p className="text-sm text-fg-muted">{fileError}</p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void loadFileByPath(selectedPath)}
                  >
                    Retry
                  </Button>
                </div>
              ) : activeFile?.isBinary ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <Octicon name="file" className="h-6 w-6 text-fg-subtle" />
                  <p className="text-sm text-fg-muted">
                    Binary file ({formatFileSize(activeFile.size)}) cannot be
                    previewed here.
                  </p>
                  {safeActiveFileUrl && (
                    <a
                      href={safeActiveFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="secondary" size="sm">
                        Open on GitHub
                      </Button>
                    </a>
                  )}
                </div>
              ) : activeFile?.isTooLarge ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <Octicon name="alert" className="h-6 w-6 text-fg-subtle" />
                  <p className="text-sm text-fg-muted">
                    This file ({formatFileSize(activeFile.size)}) is too large
                    to display inline.
                  </p>
                  {safeActiveFileUrl && (
                    <a
                      href={safeActiveFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="secondary" size="sm">
                        View on GitHub
                      </Button>
                    </a>
                  )}
                </div>
              ) : activeFile?.content === "" ? (
                <div className="px-6 py-12 text-center text-sm italic text-fg-muted">
                  This file is empty.
                </div>
              ) : activeFile?.content !== null &&
                activeFile?.content !== undefined ? (
                isMarkdown && viewMode === "preview" ? (
                  <div className="bg-bg p-6">
                    <MarkdownContent source={activeFile.content} fullWidth />
                  </div>
                ) : codeLines.length > MAX_LINE_NUMBER_LINES ? (
                  <div className="bg-bg">
                    <div className="border-b border-border-muted bg-panel px-4 py-1.5 text-[11px] text-fg-subtle">
                      Large file ({codeLines.length.toLocaleString("en-US")}{" "}
                      lines) — line numbers disabled for performance.
                    </div>
                    <pre className="overflow-x-auto whitespace-pre p-4 font-mono text-[13px] leading-6 text-fg primer-scrollbar">
                      <code>{activeFile.content}</code>
                    </pre>
                  </div>
                ) : (
                  <div className="overflow-x-auto bg-bg primer-scrollbar">
                    <table className="w-full border-collapse font-mono text-[13px] leading-6">
                      <tbody>
                        {codeLines.map((line, index) => (
                          <tr
                            key={index}
                            className="hover:bg-panel-hover/60"
                          >
                            <td className="w-12 select-none border-r border-border-muted/50 px-3 text-right align-top tabular-nums text-fg-subtle">
                              {index + 1}
                            </td>
                            <td className="whitespace-pre px-4 text-fg">
                              {line || " "}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 rounded-none border border-border-muted bg-panel px-6 py-16 text-center">
              <Octicon
                name="fileCode"
                className="h-7 w-7 text-fg-subtle"
              />
              <h2 className="text-sm font-semibold text-fg">
                Select a file to inspect
              </h2>
              <p className="max-w-sm text-xs text-fg-muted">
                Browse directories and files in the explorer on the left to view
                source code and documentation.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
