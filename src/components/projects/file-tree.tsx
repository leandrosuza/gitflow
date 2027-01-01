"use client";

import { useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Badge } from "@/components/ui/badge";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  url: string;
  html_url: string | null;
  children?: FileNode[];
}

interface FileTreeProps {
  owner: string;
  repo: string;
  files: FileNode[];
  onFileClick?: (file: FileNode) => void;
}

export function FileTree({ owner, repo, files, onFileClick }: FileTreeProps) {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  const toggleDir = (path: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedDirs.has(node.path);
    const paddingLeft = depth * 16;

    if (node.type === "dir") {
      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            className="flex items-center gap-2 w-full py-1.5 text-left hover:bg-panel-hover transition-colors border-b border-border-muted last:border-b-0"
            style={{ paddingLeft: `${paddingLeft + 8}px` }}
          >
            <Octicon
              name={isExpanded ? "arrowLeft" : "arrowLeft"}
              className={`h-3.5 w-3.5 text-fg-muted shrink-0 transition-transform ${isExpanded ? "rotate-90" : ""}`}
            />
            <Octicon name="gear" className="h-4 w-4 text-fg-muted shrink-0" />
            <span className="text-sm text-fg truncate font-medium">{node.name}</span>
          </button>
          {isExpanded && (
            <div>
              {node.children?.map((child) => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        key={node.path}
        type="button"
        onClick={() => onFileClick?.(node)}
        className="flex items-center gap-2 w-full py-1.5 text-left hover:bg-panel-hover transition-colors border-b border-border-muted last:border-b-0"
        style={{ paddingLeft: `${paddingLeft + 24}px` }}
      >
        <Octicon name="check" className="h-4 w-4 text-fg-muted shrink-0" />
        <span className="text-sm text-fg truncate">{node.name}</span>
        <span className="ml-auto text-xs text-fg-muted tabular-nums">
          {node.size > 0 ? formatSize(node.size) : ""}
        </span>
      </button>
    );
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  // Organize files into a tree structure
  const buildTree = (items: FileNode[]) => {
    const tree: Record<string, FileNode> = {};
    const root: FileNode[] = [];

    items.forEach((item) => {
      const parts = item.path.split("/");
      let currentPath = "";

      parts.forEach((part, index) => {
        currentPath = index === 0 ? part : `${currentPath}/${part}`;
        const isFile = index === parts.length - 1;

        if (!tree[currentPath]) {
          tree[currentPath] = {
            ...item,
            name: part,
            path: currentPath,
            children: [],
          };
        }

        if (isFile) {
          // This is the actual file node
          tree[currentPath] = item;
        }

        if (index > 0) {
          const parentPath = parts.slice(0, index).join("/");
          if (tree[parentPath] && tree[parentPath].children) {
            if (!tree[parentPath].children!.find((c) => c.path === currentPath)) {
              tree[parentPath].children!.push(tree[currentPath]);
            }
          }
        } else {
          if (!root.find((r) => r.path === currentPath)) {
            root.push(tree[currentPath]);
          }
        }
      });
    });

    return root;
  };

  const tree = buildTree(files);

  return (
    <div className="rounded-none border border-border-muted bg-panel overflow-hidden">
      <div className="px-4 py-3 border-b border-border-muted flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
          Files
        </h3>
        <Badge className="text-xs">{files.length} items</Badge>
      </div>
      <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
        {tree.length === 0 ? (
          <div className="p-4 text-center text-fg-muted text-sm">
            No files found
          </div>
        ) : (
          <div className="space-y-0">
            {tree.map((node) => renderNode(node))}
          </div>
        )}
      </div>
    </div>
  );
}
