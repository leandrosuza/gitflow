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
  const [treeData, setTreeData] = useState<FileNode[]>(() => {
    // Initialize: mark dirs as not loaded
    const initialized = files.map((f) => ({
      ...f,
      loaded: f.type === "file",
    }));
    console.log("Initial treeData:", initialized);
    return initialized;
  });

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
      const node = treeData.find((n) => n.path === path);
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
          
          // Update the node with children - mark dirs as not loaded so they can be expanded
          setTreeData((prev) => {
            return prev.map((n) => {
              if (n.path === path) {
                return {
                  ...n,
                  children: children.map((c) => ({
                    ...c,
                    loaded: c.type === "file", // Only files are loaded, dirs can be expanded
                  })),
                  loaded: true,
                };
              }
              return n;
            });
          });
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
            onClick={(e) => {
              e.stopPropagation();
              console.log(`Clicked dir: ${node.path}`);
              toggleDir(node.path);
            }}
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
        onClick={(e) => {
          e.stopPropagation();
          onFileClick?.(node);
        }}
        className={`flex items-center gap-2 w-full py-1.5 text-left hover:bg-panel-hover transition-colors ${
          isSelected ? "bg-panel-hover" : ""
        }`}
        style={{ paddingLeft: `${paddingLeft + 24}px` }}
      >
        <span className="text-sm text-fg truncate">{node.name}</span>
      </button>
    );
  };

  return (
    <div className="rounded-none border border-border-muted bg-panel overflow-hidden">
      <div className="px-3 py-2 border-b border-border-muted flex items-center justify-between bg-canvas-inset">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
          Files
        </h3>
        <Badge className="text-xs bg-panel">{files.length}</Badge>
      </div>
      <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
        {treeData.length === 0 ? (
          <div className="p-4 text-center text-fg-muted text-sm">
            No files found
          </div>
        ) : (
          <div className="space-y-0 py-1">
            {treeData.map((node) => renderNode(node))}
          </div>
        )}
      </div>
    </div>
  );
}
