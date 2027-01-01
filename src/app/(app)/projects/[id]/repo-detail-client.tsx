"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { safeExternalUrl } from "@/lib/utils";
import { FileTree } from "@/components/projects/file-tree";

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

interface FileNode {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  url: string;
  html_url: string | null;
}

interface RepoDetailPageProps {
  repo: GitHubRepoData;
  files: FileNode[];
  fileContent: string | null;
  fileContentsCache: Record<string, string>;
}

export default function RepoDetailPage({ repo, files, fileContent, fileContentsCache }: RepoDetailPageProps) {
  const [isStarred, setIsStarred] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [currentFileContent, setCurrentFileContent] = useState<string | null>(fileContent);
  const router = useRouter();

  const safeHomepageUrl = safeExternalUrl(repo.homepage);

  const handleStarToggle = () => {
    setIsStarred((prev) => !prev);
  };

  const handleFileClick = (file: FileNode) => {
    if (file.type === "file") {
      setSelectedFile(file);
      // Use cached content if available
      if (fileContentsCache[file.path]) {
        setCurrentFileContent(fileContentsCache[file.path]);
      } else {
        setCurrentFileContent(null);
      }
      router.push(`/projects/${repo.name}?owner=${repo.owner.login}&path=${file.path}`);
    }
  };

  const handleGoToRepo = () => {
    setSelectedFile(null);
    setCurrentFileContent(null);
    router.push(`/projects/${repo.name}?owner=${repo.owner.login}`);
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="border-b border-border-muted bg-panel">
        <div className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/projects" className="text-fg-muted hover:text-fg transition-colors">
              <Octicon name="arrowLeft" className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Octicon name="repo" className="h-5 w-5 text-fg-muted shrink-0" />
              <span className="text-sm text-fg-muted font-medium">
                {repo.owner.login}
              </span>
              <span className="text-fg-muted">/</span>
              <span className="text-sm font-semibold text-fg truncate">
                {repo.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary" size="sm" className="gap-2">
                  <Octicon name="link" className="h-4 w-4" />
                  GitHub
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)_280px]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-4">
              {files.length > 0 && (
                <FileTree
                  owner={repo.owner.login}
                  repo={repo.name}
                  files={files}
                  onFileClick={handleFileClick}
                  selectedPath={selectedFile?.path}
                />
              )}
            </div>
          </aside>

          <main className="space-y-6">
            <article>
              <div className="mb-4 flex items-center gap-2 text-xs text-fg-muted">
                <span>Created {new Date(repo.created_at).toLocaleDateString()}</span>
                <span>·</span>
                <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
              </div>

              <h1 className="mb-3 text-3xl font-bold leading-tight text-fg sm:text-4xl">
                {repo.name}
              </h1>

              {repo.description && (
                <p className="mb-4 text-base leading-relaxed text-fg">
                  {repo.description}
                </p>
              )}

              <div className="mb-6 flex flex-wrap gap-2">
                {repo.language && (
                  <Badge
                    className="border border-border-muted bg-panel-hover text-xs font-medium text-accent-hover"
                  >
                    {repo.language.toUpperCase()}
                  </Badge>
                )}
                {repo.topics.map((topic) => (
                  <Badge
                    key={topic}
                    className="border border-border-muted bg-panel-hover text-xs font-medium text-accent-hover"
                  >
                    {topic.toUpperCase()}
                  </Badge>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3 border-t border-border-muted pt-6">
                <Button
                  variant={isStarred ? "primary" : "secondary"}
                  onClick={handleStarToggle}
                  className="gap-2"
                >
                  <Octicon name="star" className="h-4 w-4" />
                  <span className="tabular-nums">
                    {(repo.stargazers_count + (isStarred ? 1 : 0)).toLocaleString("en-US")}
                  </span>
                </Button>
                <Button variant="secondary" className="gap-2">
                  <Octicon name="repoForked" className="h-4 w-4" />
                  <span className="tabular-nums">
                    {repo.forks_count.toLocaleString("en-US")}
                  </span>
                </Button>
                <Button variant="secondary" className="gap-2">
                  <Octicon name="issueOpened" className="h-4 w-4" />
                  <span className="tabular-nums">
                    {repo.open_issues_count.toLocaleString("en-US")}
                  </span>
                </Button>
              </div>
            </article>

            {currentFileContent && (
              <section className="border-t border-border-muted pt-8">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-fg">
                      {selectedFile?.name || "File"}
                    </h2>
                    <Badge className="text-xs">{selectedFile?.type || "file"}</Badge>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleGoToRepo}>
                    <Octicon name="arrowLeft" className="mr-1 h-3 w-3" />
                    Back to Tree
                  </Button>
                </div>
                <div className="rounded-none border border-border-muted bg-panel p-0 overflow-hidden">
                  <div className="bg-canvas-inset border-b border-border-muted px-4 py-2 flex items-center gap-2 text-xs text-fg-muted">
                    <Octicon name="check" className="h-4 w-4" />
                    <span>{selectedFile?.path}</span>
                    <span className="ml-auto">
                      {selectedFile?.size && selectedFile.size > 0 ? `${(selectedFile.size / 1024).toFixed(1)} KB` : ""}
                    </span>
                  </div>
                  <pre className="text-sm text-fg whitespace-pre-wrap font-mono p-4 overflow-x-auto bg-panel">
                    {currentFileContent}
                  </pre>
                </div>
              </section>
            )}

            {!currentFileContent && files.length > 0 && (
              <section className="border-t border-border-muted pt-8">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-fg">
                    README
                  </h2>
                  <Badge className="text-xs text-fg-muted">Auto-generated</Badge>
                </div>
                <div className="rounded-none border border-border-muted bg-panel p-6">
                  <p className="text-sm text-fg-muted">
                    Select a file from the tree on the left to view its content.
                  </p>
                </div>
              </section>
            )}
          </main>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-none border border-border-muted bg-panel p-4">
                <div className="space-y-2">
                  <Button
                    variant={isStarred ? "primary" : "secondary"}
                    onClick={handleStarToggle}
                    className="w-full justify-start gap-2"
                  >
                    <Octicon name="star" className="h-4 w-4" />
                    <span>Star</span>
                    <span className="ml-auto tabular-nums">
                      {(repo.stargazers_count + (isStarred ? 1 : 0)).toLocaleString("en-US")}
                    </span>
                  </Button>
                  <Button variant="secondary" className="w-full justify-start gap-2">
                    <Octicon name="repoForked" className="h-4 w-4" />
                    <span>Fork</span>
                    <span className="ml-auto tabular-nums">
                      {repo.forks_count.toLocaleString("en-US")}
                    </span>
                  </Button>
                </div>
              </div>

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <div className="mb-3 flex items-center gap-3">
                  <img
                    src={repo.owner.avatar_url}
                    alt={repo.owner.login}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-fg">
                      {repo.owner.login}
                    </p>
                    <p className="text-xs text-fg-muted">
                      @{repo.owner.login}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/profile?developer=${repo.owner.login}`}
                  className="block"
                >
                  <Button
                    variant="secondary"
                    className="w-full border-border-muted bg-panel-hover text-xs"
                  >
                    <Octicon name="person" className="mr-1 h-3 w-3" />
                    View Profile
                  </Button>
                </Link>
              </div>

              {(safeHomepageUrl || repo.html_url) && (
                <div className="rounded-none border border-border-muted bg-panel p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    Links
                  </h3>
                  <div className="space-y-2">
                    {safeHomepageUrl && (
                      <a
                        href={safeHomepageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                      >
                        <Octicon name="link" className="h-4 w-4" />
                        <span className="truncate">Homepage</span>
                        <Octicon name="arrowLeft" className="ml-auto h-3 w-3 rotate-180" />
                      </a>
                    )}
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                    >
                      <Octicon name="repo" className="h-4 w-4" />
                      <span className="truncate">Repository</span>
                      <Octicon name="arrowLeft" className="ml-auto h-3 w-3 rotate-180" />
                    </a>
                  </div>
                </div>
              )}

              <div className="rounded-none border border-border-muted bg-panel p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Details
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Visibility</span>
                    <Badge className={repo.private ? "border border-border-muted bg-panel-hover text-xs text-fg-muted" : "border border-border-muted bg-panel-hover text-xs text-accent-hover"}>
                      {repo.private ? "Private" : "Public"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Language</span>
                    <span className="text-fg">{repo.language || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Stars</span>
                    <span className="tabular-nums text-fg">
                      {repo.stargazers_count.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Forks</span>
                    <span className="tabular-nums text-fg">
                      {repo.forks_count.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Open Issues</span>
                    <span className="tabular-nums text-fg">
                      {repo.open_issues_count.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Updated</span>
                    <span className="text-fg">{new Date(repo.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 space-y-4 lg:hidden">
          <div className="rounded-none border border-border-muted bg-panel p-4">
            <div className="mb-3 flex items-center gap-3">
              <img
                src={repo.owner.avatar_url}
                alt={repo.owner.login}
                className="h-12 w-12 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {repo.owner.login}
                </p>
                <p className="text-xs text-fg-muted">@{repo.owner.login}</p>
              </div>
            </div>
            <Link
              href={`/profile?developer=${repo.owner.login}`}
              className="block"
            >
              <Button variant="secondary" className="w-full text-xs">
                <Octicon name="person" className="mr-1 h-3 w-3" />
                View Profile
              </Button>
            </Link>
          </div>

          {(safeHomepageUrl || repo.html_url) && (
            <div className="rounded-none border border-border-muted bg-panel p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted">
                Quick Links
              </h3>
              <div className="space-y-2">
                {safeHomepageUrl && (
                  <a
                    href={safeHomepageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                  >
                    <Octicon name="link" className="h-4 w-4" />
                    <span>Homepage</span>
                  </a>
                )}
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent-hover"
                >
                  <Octicon name="repo" className="h-4 w-4" />
                  <span>Repository</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
