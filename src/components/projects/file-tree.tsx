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
  selectedPath?: string | null;
}

export function FileTree({ owner, repo, files, onFileClick, selectedPath }: FileTreeProps) {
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

  const getFileIcon = (type: string, name: string) => {
    if (type === "dir") return "gear";
    const ext = name.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "ts":
      case "tsx":
      case "js":
      case "jsx":
        return "check";
      case "css":
        return "check";
      case "html":
        return "check";
      case "json":
        return "check";
      case "md":
        return "book";
      case "py":
        return "check";
      case "rs":
        return "check";
      default:
        return "check";
    }
  };

  const getFileColor = (type: string, name: string) => {
    if (type === "dir") return "text-fg";
    const ext = name.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "ts":
      case "tsx":
        return "text-accent";
      case "js":
      case "jsx":
        return "text-accent";
      case "css":
        return "text-purple-500";
      case "html":
        return "text-orange-500";
      case "json":
        return "text-yellow-500";
      case "md":
        return "text-blue-500";
      case "py":
        return "text-green-500";
      case "rs":
        return "text-orange-600";
      default:
        return "text-fg";
    }
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedDirs.has(node.path);
    const isSelected = selectedPath === node.path;
    const paddingLeft = depth * 12;

    if (node.type === "dir") {
      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            className={`flex items-center gap-1 w-full py-1 text-left hover:bg-panel-hover transition-colors ${
              isSelected ? "bg-panel-hover" : ""
            }`}
            style={{ paddingLeft: `${paddingLeft + 4}px` }}
          >
            <Octicon
              name={isExpanded ? "arrowLeft" : "arrowLeft"}
              className={`h-3.5 w-3.5 text-fg-muted shrink-0 transition-transform ${isExpanded ? "rotate-90" : ""}`}
            />
            <Octicon
              name={getFileIcon(node.type, node.name)}
              className={`h-4 w-4 shrink-0 ${isExpanded ? "text-fg" : "text-fg-muted"}`}
            />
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
        className={`flex items-center gap-1 w-full py-1 text-left hover:bg-panel-hover transition-colors ${
          isSelected ? "bg-panel-hover" : ""
        }`}
        style={{ paddingLeft: `${paddingLeft + 20}px` }}
      >
        <Octicon
          name={getFileIcon(node.type, node.name)}
          className={`h-4 w-4 shrink-0 ${getFileColor(node.type, node.name)}`}
        />
        <span className="text-sm text-fg truncate">{node.name}</span>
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
      <div className="px-3 py-2 border-b border-border-muted flex items-center justify-between bg-canvas-inset">
        <div className="flex items-center gap-2">
          <Octicon name="gear" className="h-4 w-4 text-fg-muted" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Files
          </h3>
        </div>
        <Badge className="text-xs bg-panel">{files.length}</Badge>
      </div>
      <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
        {tree.length === 0 ? (
          <div className="p-4 text-center text-fg-muted text-sm">
            No files found
          </div>
        ) : (
          <div className="space-y-0 py-1">
            {tree.map((node) => renderNode(node))}
          </div>
        )}
      </div>
    </div>
  );
}
