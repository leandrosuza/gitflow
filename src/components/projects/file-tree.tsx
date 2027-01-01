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
  loaded?: boolean;
}

interface FileTreeProps {
  owner: string;
  repo: string;
  files: FileNode[];
  onFileClick?: (file: FileNode) => void;
  selectedPath?: string | null;
  onExpandDir?: (path: string) => Promise<FileNode[]>;
}

export function FileTree({ owner, repo, files, onFileClick, selectedPath, onExpandDir }: FileTreeProps) {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());
  const [loadingDirs, setLoadingDirs] = useState<Set<string>>(new Set());
  const [treeData, setTreeData] = useState<FileNode[]>(files);

  const toggleDir = async (path: string) => {
    const isExpanded = expandedDirs.has(path);

    if (isExpanded) {
      // Collapse
      setExpandedDirs((prev) => {
        const next = new Set(prev);
        next.delete(path);
        return next;
      });
    } else {
      // Expand
      setExpandedDirs((prev) => {
        const next = new Set(prev);
        next.add(path);
        return next;
      });

      // Load children if not loaded
      const node = findNode(treeData, path);
      console.log(`Toggle dir ${path}, node:`, node, `loaded: ${node?.loaded}, type: ${node?.type}`);
      if (node && node.type === "dir" && !node.loaded && onExpandDir) {
        setLoadingDirs((prev) => {
          const next = new Set(prev);
          next.add(path);
          return next;
        });

        try {
          const children = await onExpandDir(path);
          console.log(`Loaded ${children.length} items for ${path}:`, children);
          const newTreeData = cloneTree(treeData);
          const updated = updateNodeChildren(newTreeData, path, children);
          console.log(`Updated node ${path}:`, updated);
          console.log(`New treeData:`, newTreeData);
          setTreeData(newTreeData);
        } catch (error) {
          console.error(`Failed to load directory ${path}:`, error);
        } finally {
          setLoadingDirs((prev) => {
            const next = new Set(prev);
            next.delete(path);
            return next;
          });
        }
      } else {
        console.log(`Skipping load for ${path}: node=${!!node}, type=${node?.type}, loaded=${node?.loaded}`);
      }
    }
  };

  const findNode = (nodes: FileNode[], path: string): FileNode | null => {
    for (const node of nodes) {
      if (node.path === path) return node;
      if (node.children) {
        const found = findNode(node.children, path);
        if (found) return found;
      }
    }
    return null;
  };

  const cloneTree = (nodes: FileNode[]): FileNode[] => {
    return nodes.map((node) => ({
      ...node,
      children: node.children ? cloneTree(node.children) : undefined,
    }));
  };

  const updateNodeChildren = (nodes: FileNode[], path: string, children: FileNode[]) => {
    console.log(`updateNodeChildren called with path=${path}, children.length=${children.length}`);
    for (const node of nodes) {
      console.log(`Checking node: ${node.path} (target: ${path})`);
      if (node.path === path) {
        console.log(`Found node, setting children:`, children);
        node.children = children;
        node.loaded = true;
        return true;
      }
      if (node.children) {
        console.log(`Recursing into children of ${node.path}`);
        if (updateNodeChildren(node.children, path, children)) return true;
      }
    }
    console.log(`Node not found: ${path}`);
    return false;
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedDirs.has(node.path);
    const isSelected = selectedPath === node.path;
    const isLoading = loadingDirs.has(node.path);
    const paddingLeft = depth * 16;

    console.log(`Rendering node: ${node.path}, type: ${node.type}, children: ${node.children?.length || 0}, loaded: ${node.loaded}`);

    if (node.type === "dir") {
      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            className={`flex items-center gap-2 w-full py-1.5 text-left hover:bg-panel-hover transition-colors ${
              isSelected ? "bg-panel-hover" : ""
            }`}
            style={{ paddingLeft: `${paddingLeft + 8}px` }}
          >
            <Octicon
              name="arrowLeft"
              className={`h-3.5 w-3.5 text-fg-muted shrink-0 transition-transform ${isExpanded ? "-rotate-90" : ""}`}
            />
            <span className="text-sm text-fg truncate font-medium">{node.name}</span>
            {isLoading && (
              <span className="text-xs text-fg-muted">Loading...</span>
            )}
          </button>
          {isExpanded && node.children && node.children.length > 0 && (
            <div>
              {node.children.map((child) => renderNode(child, depth + 1))}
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
        className={`flex items-center gap-2 w-full py-1.5 text-left hover:bg-panel-hover transition-colors ${
          isSelected ? "bg-panel-hover" : ""
        }`}
        style={{ paddingLeft: `${paddingLeft + 24}px` }}
      >
        <span className="text-sm text-fg truncate">{node.name}</span>
      </button>
    );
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
            type: isFile ? item.type : "dir",
            children: undefined,
            loaded: false, // Everything starts as not loaded
          };
        }

        if (isFile) {
          // This is the actual file node - mark as loaded
          tree[currentPath] = {
            ...item,
            name: part,
            path: currentPath,
            children: undefined,
            loaded: true,
          };
        } else {
          // For directories, explicitly set loaded: false
          tree[currentPath].loaded = false;
        }

        if (index > 0) {
          const parentPath = parts.slice(0, index).join("/");
          if (tree[parentPath]) {
            if (!tree[parentPath].children) {
              tree[parentPath].children = [];
            }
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

    console.log("Built tree:", root);
    return root;
  };

  const tree = buildTree(treeData);

  return (
    <div className="rounded-none border border-border-muted bg-panel overflow-hidden">
      <div className="px-3 py-2 border-b border-border-muted flex items-center justify-between bg-canvas-inset">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
          Files
        </h3>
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
