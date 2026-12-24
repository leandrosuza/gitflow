"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  INITIAL_GITHUB_REPOS,
  type ProjectType,
  type ProjectVisibility,
} from "@/lib/projects";

const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: "web", label: "Web Application" },
  { value: "mobile", label: "Mobile App" },
  { value: "desktop", label: "Desktop App" },
  { value: "api", label: "API / Backend" },
  { value: "library", label: "Library / SDK" },
  { value: "other", label: "Other" },
];

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  path: string;
}

const mockFileTree: FileNode[] = [
  {
    id: "root",
    name: "edge-latency-profiler",
    type: "folder",
    path: "",
    children: [
      {
        id: "src",
        name: "src",
        type: "folder",
        path: "src",
        children: [
          { id: "src-index", name: "index.ts", type: "file", path: "src/index.ts" },
          { id: "src-probe", name: "probe.ts", type: "file", path: "src/probe.ts" },
          { id: "src-metrics", name: "metrics.ts", type: "file", path: "src/metrics.ts" },
          {
            id: "src-utils",
            name: "utils",
            type: "folder",
            path: "src/utils",
            children: [
              { id: "src-utils-timing", name: "timing.ts", type: "file", path: "src/utils/timing.ts" },
              { id: "src-utils-latency", name: "latency.ts", type: "file", path: "src/utils/latency.ts" },
            ],
          },
        ],
      },
      { id: "package", name: "package.json", type: "file", path: "package.json" },
      { id: "readme", name: "README.md", type: "file", path: "README.md" },
      { id: "gitignore", name: ".gitignore", type: "file", path: ".gitignore" },
      {
        id: "tests",
        name: "tests",
        type: "folder",
        path: "tests",
        children: [
          { id: "tests-probe", name: "probe.test.ts", type: "file", path: "tests/probe.test.ts" },
          { id: "tests-metrics", name: "metrics.test.ts", type: "file", path: "tests/metrics.test.ts" },
        ],
      },
    ],
  },
];

export default function PublishProjectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const repoParam = searchParams.get("repo");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ProjectType>("web");
  const [visibility, setVisibility] = useState<ProjectVisibility>("public");
  const [price, setPrice] = useState("");
  const [selectedRepo, setSelectedRepo] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(["root", "src", "src-utils", "tests"]));

  useEffect(() => {
    if (repoParam && INITIAL_GITHUB_REPOS.find((r) => r.id === repoParam)) {
      setSelectedRepo(repoParam);
    }
  }, [repoParam]);

  const toggleFolder = (id: string) => {
    const newSet = new Set(expandedFolders);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedFolders(newSet);
  };

  const toggleFileSelection = (path: string) => {
    const newSet = new Set(selectedFiles);
    if (newSet.has(path)) {
      newSet.delete(path);
    } else {
      newSet.add(path);
    }
    setSelectedFiles(newSet);
  };

  const toggleFolderSelection = (node: FileNode) => {
    const allPaths = getAllPaths(node);
    const newSet = new Set(selectedFiles);
    const allSelected = allPaths.every((p) => newSet.has(p));

    if (allSelected) {
      allPaths.forEach((p) => newSet.delete(p));
    } else {
      allPaths.forEach((p) => newSet.add(p));
    }
    setSelectedFiles(newSet);
  };

  const getAllPaths = (node: FileNode): string[] => {
    if (node.type === "file") return [node.path];
    return node.children?.flatMap(getAllPaths) ?? [];
  };

  const isNodeSelected = (node: FileNode): boolean => {
    if (node.type === "file") return selectedFiles.has(node.path);
    const paths = getAllPaths(node);
    return paths.length > 0 && paths.every((p) => selectedFiles.has(p));
  };

  const isNodePartiallySelected = (node: FileNode): boolean => {
    if (node.type === "file") return false;
    const paths = getAllPaths(node);
    return paths.some((p) => selectedFiles.has(p)) && !isNodeSelected(node);
  };

  function FileTreeItem({ node, level = 0 }: { node: FileNode; level?: number }) {
    const isExpanded = expandedFolders.has(node.id);
    const isSelected = isNodeSelected(node);
    const isPartial = isNodePartiallySelected(node);

    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => {
            if (node.type === "folder") {
              toggleFolder(node.id);
            } else {
              toggleFileSelection(node.path);
            }
          }}
          className="flex w-full items-center gap-2 rounded-none px-2 py-1.5 text-left text-sm transition-colors hover:bg-panel-hover"
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          <span className="w-4">
            {node.type === "folder" && (
              <Octicon
                name="chevronRight"
                className={cn(
                  "h-3.5 w-3.5 text-fg-muted transition-transform",
                  isExpanded && "rotate-90"
                )}
              />
            )}
          </span>
          <span className="w-4">
            {node.type === "folder" ? (
              <input
                type="checkbox"
                checked={isSelected}
                readOnly
                ref={(el) => {
                  if (el) el.indeterminate = isPartial;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFolderSelection(node);
                }}
                className="h-3.5 w-3.5 accent-accent-emphasis"
              />
            ) : (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleFileSelection(node.path)}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-3.5 w-3.5 accent-accent-emphasis"
              />
            )}
          </span>
          <span
            className={cn(
              "truncate",
              node.type === "folder" && "font-medium",
              isSelected && "text-accent"
            )}
          >
            {node.name}
          </span>
          {node.type === "folder" && (isSelected || isPartial) && (
            <span className="ml-auto text-xs text-fg-muted">
              {isSelected ? "All" : "Partial"}
            </span>
          )}
        </button>
        {node.type === "folder" && isExpanded && node.children && (
          <div>
            {node.children.map((child) => (
              <FileTreeItem key={child.id} node={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);

    setTimeout(() => {
      setIsPublishing(false);
      router.push("/projects");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
          >
            <Octicon name="arrowLeft" className="h-4 w-4" />
            Cancel
          </button>
          <h1 className="text-lg font-semibold text-fg">Publish Project</h1>
          <div className="w-20" />
        </div>
      </header>

      {/* Form */}
      <form onSubmit={handlePublish} className="mx-auto max-w-5xl px-6 py-8">
        <div className="space-y-8">
          {/* Basic Info */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg">Basic Information</h2>

            <div className="space-y-1.5">
              <label htmlFor="name" className="block text-sm font-medium text-fg">
                Publication name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., My Awesome Project"
                className="h-11 w-full rounded-none border border-border bg-canvas-inset px-4 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="description" className="block text-sm font-medium text-fg">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project in detail..."
                className="w-full rounded-none border border-border bg-canvas-inset px-4 py-3 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent resize-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="type" className="block text-sm font-medium text-fg">
                Project type
              </label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as ProjectType)}
                className="h-11 w-full rounded-none border border-border bg-canvas-inset px-4 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent"
              >
                {PROJECT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Visibility & Pricing */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg">Visibility & Pricing</h2>

            <div className="flex flex-col gap-3 rounded-none border border-border bg-panel p-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={visibility === "public"}
                  onChange={(e) => setVisibility(e.target.value as ProjectVisibility)}
                  className="h-4 w-4 accent-accent-emphasis"
                />
                <div>
                  <p className="text-sm font-medium text-fg">Public</p>
                  <p className="text-xs text-fg-muted">
                    Anyone can view and access your project
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={visibility === "private"}
                  onChange={(e) => setVisibility(e.target.value as ProjectVisibility)}
                  className="h-4 w-4 accent-accent-emphasis"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-fg">Private</p>
                  <p className="text-xs text-fg-muted">
                    Only paying users can access your project
                  </p>
                </div>
              </label>

              {visibility === "private" && (
                <div className="ml-7 space-y-1.5">
                  <label htmlFor="price" className="block text-sm font-medium text-fg">
                    Price (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-fg-muted">
                      $
                    </span>
                    <input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className="h-11 w-full rounded-none border border-border bg-canvas-inset pl-8 pr-4 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent"
                      required
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Repository & Files */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg">Repository & Files</h2>

            <div className="space-y-1.5">
              <label htmlFor="repo" className="block text-sm font-medium text-fg">
                Select repository to publish
              </label>
              <select
                id="repo"
                value={selectedRepo}
                onChange={(e) => setSelectedRepo(e.target.value)}
                className="h-11 w-full rounded-none border border-border bg-canvas-inset px-4 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent"
              >
                <option value="">Select a repository...</option>
                {INITIAL_GITHUB_REPOS.map((repo) => (
                  <option key={repo.id} value={repo.id}>
                    {repo.owner}/{repo.name} · {repo.language} · {repo.stars} stars
                  </option>
                ))}
              </select>
            </div>

            {selectedRepo && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-fg">
                    Select files to make publicly available
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedFiles(new Set())}
                    className="text-xs text-fg-muted hover:text-fg"
                  >
                    Clear selection
                  </button>
                </div>
                <div className="rounded-none border border-border bg-canvas-inset p-2 max-h-96 overflow-y-auto primer-scrollbar">
                  {mockFileTree.map((node) => (
                    <FileTreeItem key={node.id} node={node} />
                  ))}
                </div>
                <p className="text-xs text-fg-muted">
                  {selectedFiles.size} file{selectedFiles.size !== 1 ? "s" : ""} selected
                </p>
              </div>
            )}
          </section>

          {/* Attachments */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg">Attachments</h2>

            <div className="rounded-none border-2 border-dashed border-border-muted bg-canvas-inset p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-panel">
                <Octicon name="circle" className="h-6 w-6 text-fg-muted" />
              </div>
              <p className="text-sm font-medium text-fg">
                Drag and drop images here, or click to browse
              </p>
              <p className="mt-1 text-xs text-fg-muted">
                PNG, JPG, GIF up to 5MB each
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-none bg-accent-emphasis px-4 text-xs font-semibold text-white transition-colors hover:bg-accent cursor-pointer"
              >
                Browse files
              </label>
            </div>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachments.map((url, i) => (
                  <div
                    key={i}
                    className="relative h-20 w-20 overflow-hidden rounded-none border border-border"
                  >
                    <img
                      src={url}
                      alt={`Attachment ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setAttachments(attachments.filter((_, j) => j !== i));
                      }}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                    >
                      <Octicon name="x" className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPublishing || !name || !description || !selectedRepo}
            >
              {isPublishing ? "Publishing..." : "Publish Project"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
