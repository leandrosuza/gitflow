"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Octicon, type OcticonName } from "@/components/ui/octicon";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  url: string;
  html_url: string | null;
  children?: FileTreeNode[];
  loaded?: boolean;
}

interface FileTreeProps {
  files: FileTreeNode[];
  selectedPath?: string | null;
  onFileClick?: (file: FileTreeNode) => void;
  onExpandDir?: (path: string) => Promise<FileTreeNode[]>;
}

const CODE_EXTENSION_RE =
  /\.(tsx?|jsx?|mjs|cjs|py|java|kt|go|rs|rb|php|cs|cpp|cc|c|h|hpp|swift|scala|sh|bash|zsh|ps1|sql|graphql|gql|css|scss|sass|less|html?|xml|svg|vue|svelte|astro|json|ya?ml|toml|ini|env|prisma)$/i;
const MARKDOWN_EXTENSION_RE = /\.(md|markdown|mdx)$/i;
const LOCK_OR_CONFIG_RE =
  /^(package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|tsconfig.*\.json|next\.config\..*|eslint\.config\..*|dockerfile|makefile)$/i;

function sortNodes(nodes: FileTreeNode[]): FileTreeNode[] {
  return [...nodes].sort((a, b) => {
    const aIsDir = a.type === "dir";
    const bIsDir = b.type === "dir";
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
}

function normalizeNodes(nodes: FileTreeNode[]): FileTreeNode[] {
  return sortNodes(nodes).map((node) => ({
    ...node,
    loaded: node.type === "dir" ? Boolean(node.loaded && node.children) : true,
    children: node.children ? normalizeNodes(node.children) : undefined,
  }));
}

function findNode(
  nodes: FileTreeNode[],
  targetPath: string,
): FileTreeNode | null {
  for (const node of nodes) {
    if (node.path === targetPath) return node;
    if (node.children) {
      const found = findNode(node.children, targetPath);
      if (found) return found;
    }
  }
  return null;
}

function updateNode(
  nodes: FileTreeNode[],
  targetPath: string,
  updater: (node: FileTreeNode) => FileTreeNode,
): FileTreeNode[] {
  let changed = false;
  const next = nodes.map((node) => {
    if (node.path === targetPath) {
      changed = true;
      return updater(node);
    }
    if (
      node.children &&
      (targetPath.startsWith(`${node.path}/`) || node.children.length > 0)
    ) {
      const updatedChildren = updateNode(node.children, targetPath, updater);
      if (updatedChildren !== node.children) {
        changed = true;
        return { ...node, children: updatedChildren };
      }
    }
    return node;
  });

  return changed ? next : nodes;
}

function filterNodes(nodes: FileTreeNode[], query: string): FileTreeNode[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return nodes;

  const result: FileTreeNode[] = [];
  for (const node of nodes) {
    const matchesSelf = node.name.toLowerCase().includes(normalized);
    if (node.type === "dir") {
      const filteredChildren = node.children
        ? filterNodes(node.children, normalized)
        : undefined;
      if (matchesSelf || (filteredChildren && filteredChildren.length > 0)) {
        result.push({
          ...node,
          children: matchesSelf ? node.children : filteredChildren,
        });
      }
    } else if (matchesSelf) {
      result.push(node);
    }
  }
  return result;
}

function getAncestorDirs(filePath?: string | null): string[] {
  if (!filePath) return [];
  const parts = filePath.split("/").filter(Boolean);
  if (parts.length <= 1) return [];
  const ancestors: string[] = [];
  for (let i = 0; i < parts.length - 1; i++) {
    ancestors.push(parts.slice(0, i + 1).join("/"));
  }
  return ancestors;
}

function getFileIconMeta(node: FileTreeNode): {
  name: OcticonName;
  className: string;
} {
  if (node.type === "submodule") {
    return { name: "fileSubmodule", className: "text-fg-subtle" };
  }
  const lowerName = node.name.toLowerCase();
  if (LOCK_OR_CONFIG_RE.test(lowerName)) {
    return { name: "package", className: "text-fg-muted" };
  }
  if (MARKDOWN_EXTENSION_RE.test(lowerName)) {
    return { name: "book", className: "text-accent-hover" };
  }
  if (CODE_EXTENSION_RE.test(lowerName)) {
    return { name: "fileCode", className: "text-fg-muted" };
  }
  return { name: "file", className: "text-fg-subtle" };
}

function IndentGuides({ depth }: { depth: number }) {
  if (depth === 0) return null;
  return (
    <span className="inline-flex shrink-0 self-stretch" aria-hidden>
      {Array.from({ length: depth }).map((_, idx) => (
        <span
          key={idx}
          className="inline-block w-3.5 shrink-0 border-r border-border-muted/60"
        />
      ))}
    </span>
  );
}

export function FileTree({
  files,
  selectedPath,
  onFileClick,
  onExpandDir,
}: FileTreeProps) {
  const [treeData, setTreeData] = useState<FileTreeNode[]>(() =>
    normalizeNodes(files),
  );
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(
    () => new Set(getAncestorDirs(selectedPath)),
  );
  const [loadingDirs, setLoadingDirs] = useState<Set<string>>(() => new Set());
  const [dirErrors, setDirErrors] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("");

  const treeRef = useRef<FileTreeNode[]>(treeData);
  const inFlightRef = useRef<Set<string>>(new Set());

  const applyTreeUpdate = useCallback(
    (updater: (prev: FileTreeNode[]) => FileTreeNode[]) => {
      setTreeData((prev) => {
        const next = updater(prev);
        treeRef.current = next;
        return next;
      });
    },
    [],
  );

  const loadDir = useCallback(
    async (path: string, force = false) => {
      if (!onExpandDir) return;
      if (inFlightRef.current.has(path)) return;

      const node = findNode(treeRef.current, path);
      if (!node || node.type !== "dir") return;
      if (node.loaded && !force) return;

      inFlightRef.current.add(path);
      setLoadingDirs((prev) => {
        const next = new Set(prev);
        next.add(path);
        return next;
      });
      setDirErrors((prev) => {
        if (!(path in prev)) return prev;
        const next = { ...prev };
        delete next[path];
        return next;
      });

      try {
        const children = await onExpandDir(path);
        const normalizedChildren = normalizeNodes(children);
        applyTreeUpdate((prev) =>
          updateNode(prev, path, (target) => ({
            ...target,
            children: normalizedChildren,
            loaded: true,
          })),
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load folder";
        setDirErrors((prev) => ({ ...prev, [path]: message }));
      } finally {
        inFlightRef.current.delete(path);
        setLoadingDirs((prev) => {
          const next = new Set(prev);
          next.delete(path);
          return next;
        });
      }
    },
    [applyTreeUpdate, onExpandDir],
  );

  useEffect(() => {
    const ancestors = getAncestorDirs(selectedPath);
    if (ancestors.length === 0 || !onExpandDir) return;

    let cancelled = false;
    async function expandAncestors() {
      for (const dirPath of ancestors) {
        if (cancelled) return;
        const existing = findNode(treeRef.current, dirPath);
        if (!existing) break;

        setExpandedDirs((prev) => {
          if (prev.has(dirPath)) return prev;
          const next = new Set(prev);
          next.add(dirPath);
          return next;
        });

        if (!existing.loaded) {
          await loadDir(dirPath);
        }
      }
    }

    void expandAncestors();
    return () => {
      cancelled = true;
    };
  }, [loadDir, onExpandDir, selectedPath]);

  const toggleDir = (path: string) => {
    const isExpanded = expandedDirs.has(path);

    if (isExpanded) {
      setExpandedDirs((prev) => {
        const next = new Set(prev);
        next.delete(path);
        return next;
      });
      return;
    }

    setExpandedDirs((prev) => {
      const next = new Set(prev);
      next.add(path);
      return next;
    });

    void loadDir(path);
  };

  const hasFilter = filter.trim().length > 0;
  const visibleNodes = useMemo(
    () => (hasFilter ? filterNodes(treeData, filter) : treeData),
    [filter, hasFilter, treeData],
  );

  const renderNode = (node: FileTreeNode, depth = 0) => {
    const isExpanded = expandedDirs.has(node.path) || hasFilter;
    const isSelected = selectedPath === node.path;
    const isLoading = loadingDirs.has(node.path);
    const error = dirErrors[node.path];

    if (node.type === "dir") {
      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            aria-expanded={isExpanded}
            className={cn(
              "group flex w-full items-center gap-1.5 py-1.5 pl-2 pr-2.5 text-left transition-colors",
              "hover:bg-panel-hover text-fg-muted hover:text-fg",
              isSelected && "bg-accent-subtle text-fg",
            )}
          >
            <IndentGuides depth={depth} />
            <Octicon
              name="chevronRight"
              className={cn(
                "h-3 w-3 shrink-0 text-fg-subtle transition-transform duration-150",
                isExpanded && "rotate-90",
              )}
            />
            <Octicon
              name={isExpanded ? "fileDirectoryOpen" : "fileDirectory"}
              className="h-4 w-4 shrink-0 text-accent"
            />
            <span className="truncate text-[13px] font-medium text-fg">
              {node.name}
            </span>
            {isLoading && (
              <span className="ml-auto shrink-0 text-[11px] text-fg-subtle">
                ...
              </span>
            )}
          </button>

          {isExpanded && (
            <div>
              {error ? (
                <div className="flex items-center gap-1.5 py-1 pl-2 pr-2.5 text-xs text-fg-subtle">
                  <IndentGuides depth={depth + 1} />
                  <Octicon name="alert" className="h-3.5 w-3.5 shrink-0 text-danger" />
                  <span className="truncate">Error</span>
                  <button
                    type="button"
                    onClick={() => void loadDir(node.path, true)}
                    className="ml-auto shrink-0 text-accent-hover hover:underline"
                  >
                    Retry
                  </button>
                </div>
              ) : isLoading && (!node.children || node.children.length === 0) ? (
                <div className="flex items-center gap-1.5 py-1 pl-2 pr-2.5 text-xs text-fg-subtle">
                  <IndentGuides depth={depth + 1} />
                  <span className="pl-4">Loading...</span>
                </div>
              ) : node.children && node.children.length > 0 ? (
                node.children.map((child) => renderNode(child, depth + 1))
              ) : node.loaded ? (
                <div className="flex items-center gap-1.5 py-1 pl-2 pr-2.5 text-xs text-fg-subtle">
                  <IndentGuides depth={depth + 1} />
                  <span className="pl-4 italic">Empty folder</span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      );
    }

    const icon = getFileIconMeta(node);

    return (
      <button
        key={node.path}
        type="button"
        onClick={() => onFileClick?.(node)}
        aria-current={isSelected ? "true" : undefined}
        className={cn(
          "flex w-full items-center gap-1.5 py-1.5 pl-2 pr-2.5 text-left transition-colors",
          isSelected
            ? "border-l-2 border-accent bg-accent-subtle pl-[6px] font-medium text-fg"
            : "text-fg-muted hover:bg-panel-hover hover:text-fg",
        )}
      >
        <IndentGuides depth={depth} />
        <span className="inline-block w-3 shrink-0" aria-hidden />
        <Octicon name={icon.name} className={cn("h-4 w-4 shrink-0", icon.className)} />
        <span className="truncate text-[13px]">{node.name}</span>
      </button>
    );
  };

  return (
    <div className="overflow-hidden rounded-none border border-border-muted bg-panel">
      <div className="flex items-center justify-between border-b border-border-muted bg-canvas-inset px-3 py-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
          Files
        </h3>
        <Badge className="bg-panel text-[11px] tabular-nums">{treeData.length}</Badge>
      </div>

      <div className="border-b border-border-muted bg-bg/40 px-2 py-1.5">
        <div className="relative flex items-center">
          <Octicon
            name="search"
            className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-fg-subtle"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter files..."
            aria-label="Filter files"
            className="w-full rounded-none border border-border-muted bg-bg py-1 pl-7 pr-6 text-xs text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />
          {hasFilter && (
            <button
              type="button"
              onClick={() => setFilter("")}
              aria-label="Clear filter"
              className="absolute right-1.5 text-fg-subtle hover:text-fg"
            >
              <Octicon name="x" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[calc(100vh-280px)] overflow-y-auto primer-scrollbar py-1">
        {visibleNodes.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-fg-muted">
            {hasFilter ? "No matching files loaded" : "No files found"}
          </div>
        ) : (
          visibleNodes.map((node) => renderNode(node))
        )}
      </div>
    </div>
  );
}
