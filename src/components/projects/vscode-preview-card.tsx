"use client";

import { useMemo, useRef, useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { DEFAULT_PREVIEW_PATHS } from "@/lib/projects";
import { cn } from "@/lib/utils";

interface TreeNode {
  id: string;
  name: string;
  path: string;
  type: "folder" | "file";
  language?: string;
  children?: TreeNode[];
}

function buildMockTree(projectName: string): TreeNode[] {
  return [
    {
      id: "root",
      name: projectName || "project-mockup",
      path: "",
      type: "folder",
      children: [
        {
          id: "src",
          name: "src",
          path: "src",
          type: "folder",
          children: [
            {
              id: "src-index",
              name: "index.ts",
              path: "src/index.ts",
              type: "file",
              language: "TypeScript",
            },
            {
              id: "src-components",
              name: "components",
              path: "src/components",
              type: "folder",
              children: [
                {
                  id: "src-components-app",
                  name: "App.tsx",
                  path: "src/components/App.tsx",
                  type: "file",
                  language: "TSX",
                },
                {
                  id: "src-components-header",
                  name: "Header.tsx",
                  path: "src/components/Header.tsx",
                  type: "file",
                  language: "TSX",
                },
              ],
            },
            {
              id: "src-lib",
              name: "lib",
              path: "src/lib",
              type: "folder",
              children: [
                {
                  id: "src-lib-config",
                  name: "config.ts",
                  path: "src/lib/config.ts",
                  type: "file",
                  language: "TypeScript",
                },
                {
                  id: "src-lib-client",
                  name: "client.ts",
                  path: "src/lib/client.ts",
                  type: "file",
                  language: "TypeScript",
                },
              ],
            },
          ],
        },
        {
          id: "tests",
          name: "tests",
          path: "tests",
          type: "folder",
          children: [
            {
              id: "tests-app",
              name: "app.test.ts",
              path: "tests/app.test.ts",
              type: "file",
              language: "TypeScript",
            },
          ],
        },
        {
          id: "readme",
          name: "README.md",
          path: "README.md",
          type: "file",
          language: "Markdown",
        },
        {
          id: "package-json",
          name: "package.json",
          path: "package.json",
          type: "file",
          language: "JSON",
        },
        {
          id: "tsconfig",
          name: "tsconfig.json",
          path: "tsconfig.json",
          type: "file",
          language: "JSON",
        },
        {
          id: "env-example",
          name: ".env.example",
          path: ".env.example",
          type: "file",
          language: "ENV",
        },
      ],
    },
  ];
}

function getMockFileContent(
  path: string,
  projectName: string,
  language: string,
  branch: string
): string {
  const safeName = projectName || "project-mockup";
  switch (path) {
    case "README.md":
      return [
        `# ${safeName}`,
        "",
        `> Mockup preview repository synced from GitHub (${branch}).`,
        "",
        "## Overview",
        `Primary stack: ${language || "TypeScript"}`,
        "",
        "## Quick Start",
        "```bash",
        "npm install",
        "npm run dev",
        "```",
        "",
        "## Structure",
        "- `src/index.ts` — application entry point",
        "- `src/components/` — reusable UI building blocks",
        "- `src/lib/` — configuration and API client helpers",
        "- `tests/` — unit and integration test suite",
      ].join("\n");
    case "package.json":
      return [
        "{",
        `  "name": "${safeName.toLowerCase().replace(/\s+/g, "-")}",`,
        '  "version": "1.0.0",',
        '  "private": true,',
        '  "scripts": {',
        '    "dev": "vite --port 3000",',
        '    "build": "tsc && vite build",',
        '    "test": "vitest run",',
        '    "lint": "eslint src"',
        "  },",
        '  "dependencies": {',
        '    "react": "^19.0.0",',
        '    "react-dom": "^19.0.0"',
        "  },",
        '  "devDependencies": {',
        '    "typescript": "^5.7.0",',
        '    "vitest": "^2.1.0"',
        "  }",
        "}",
      ].join("\n");
    case "src/index.ts":
      return [
        "// Application entry point (mockup)",
        'import { createConfig } from "./lib/config";',
        'import { createClient } from "./lib/client";',
        "",
        `const config = createConfig({`,
        `  name: "${safeName}",`,
        `  branch: "${branch}",`,
        '  environment: "production",',
        "});",
        "",
        "export const client = createClient(config);",
        "",
        "export async function bootstrap() {",
        "  const status = await client.healthcheck();",
        '  if (!status.ok) throw new Error("Service unavailable");',
        "  return { startedAt: new Date().toISOString(), config };",
        "}",
      ].join("\n");
    case "src/components/App.tsx":
      return [
        'import { Header } from "./Header";',
        "",
        "export function App() {",
        "  return (",
        '    <main className="min-h-screen bg-[#0d1117] text-[#f0f6fc]">',
        `      <Header title="${safeName}" branch="${branch}" />`,
        '      <section className="mx-auto max-w-5xl px-6 py-12">',
        '        <h1 className="text-3xl font-bold">',
        `          Welcome to ${safeName}`,
        "        </h1>",
        '        <p className="mt-3 text-sm text-[#9198a1]">',
        "          Mockup preview component rendered inside the file tree.",
        "        </p>",
        "      </section>",
        "    </main>",
        "  );",
        "}",
      ].join("\n");
    case "src/components/Header.tsx":
      return [
        "interface HeaderProps {",
        "  title: string;",
        "  branch: string;",
        "}",
        "",
        "export function Header({ title, branch }: HeaderProps) {",
        "  return (",
        '    <header className="flex h-14 items-center justify-between border-b border-[#30363d] px-6">',
        '      <span className="text-sm font-semibold">{title}</span>',
        '      <span className="font-mono text-xs text-[#9198a1]">',
        "        {branch}",
        "      </span>",
        "    </header>",
        "  );",
        "}",
      ].join("\n");
    case "src/lib/config.ts":
      return [
        "export interface AppConfig {",
        "  name: string;",
        "  branch: string;",
        '  environment: "development" | "staging" | "production";',
        "  timeoutMs: number;",
        "}",
        "",
        "export function createConfig(",
        "  overrides: Partial<AppConfig> = {}",
        "): AppConfig {",
        "  return {",
        `    name: "${safeName}",`,
        `    branch: "${branch}",`,
        '    environment: "development",',
        "    timeoutMs: 5000,",
        "    ...overrides,",
        "  };",
        "}",
      ].join("\n");
    case "src/lib/client.ts":
      return [
        'import type { AppConfig } from "./config";',
        "",
        "export function createClient(config: AppConfig) {",
        "  return {",
        "    async healthcheck() {",
        "      return {",
        "        ok: true,",
        "        service: config.name,",
        "        branch: config.branch,",
        "      };",
        "    },",
        "    async fetchMetrics() {",
        "      return { uptime: 99.98, p95LatencyMs: 42 };",
        "    },",
        "  };",
        "}",
      ].join("\n");
    case "tests/app.test.ts":
      return [
        'import { describe, expect, it } from "vitest";',
        'import { createConfig } from "../src/lib/config";',
        'import { createClient } from "../src/lib/client";',
        "",
        `describe("${safeName} client", () => {`,
        '  it("returns ok from healthcheck", async () => {',
        "    const client = createClient(createConfig());",
        "    const result = await client.healthcheck();",
        "    expect(result.ok).toBe(true);",
        "  });",
        "});",
      ].join("\n");
    case "tsconfig.json":
      return [
        "{",
        '  "compilerOptions": {',
        '    "target": "ES2022",',
        '    "module": "ESNext",',
        '    "moduleResolution": "Bundler",',
        '    "strict": true,',
        '    "jsx": "react-jsx",',
        '    "skipLibCheck": true',
        "  },",
        '  "include": ["src", "tests"]',
        "}",
      ].join("\n");
    case ".env.example":
      return [
        "# Example environment variables (never commit real secrets)",
        "APP_ENV=development",
        "API_BASE_URL=https://api.example.com",
        "PUBLIC_PREVIEW_ENABLED=true",
      ].join("\n");
    default:
      return "// Select a file from the explorer sidebar to preview its mockup content.";
  }
}

function collectFilePaths(node: TreeNode): string[] {
  if (node.type === "file") return [node.path];
  return node.children?.flatMap(collectFilePaths) ?? [];
}

function collectFileNodes(nodes: TreeNode[]): TreeNode[] {
  return nodes.flatMap((node) =>
    node.type === "file" ? [node] : collectFileNodes(node.children ?? [])
  );
}

function getLineColorClass(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith("//") || trimmed.startsWith("# ")) {
    return trimmed.startsWith("# ") ? "text-accent font-semibold" : "text-fg-subtle";
  }
  if (trimmed.startsWith("#")) return "text-fg-subtle";
  if (
    /^(import|export|const|let|async|function|return|interface|describe|it|if)\b/.test(
      trimmed
    )
  ) {
    return "text-[#ff7b72]";
  }
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    return "text-[#a5d6ff]";
  }
  return "text-fg";
}

function FileBadgeColor(ext: string) {
  switch (ext) {
    case "ts":
    case "tsx":
      return "text-[#3178c6]";
    case "json":
      return "text-[#d29922]";
    case "md":
      return "text-[#58a6ff]";
    default:
      return "text-fg-subtle";
  }
}

export interface VSCodePreviewCardProps {
  projectName: string;
  language: string;
  branch: string;
  visiblePaths?: string[];
  hiddenLines?: Record<string, number[]>;
  onVisiblePathsChange?: (paths: string[]) => void;
  onHiddenLinesChange?: (hiddenLines: Record<string, number[]>) => void;
}

export function VSCodePreviewCard({
  projectName,
  language,
  branch,
  visiblePaths: controlledVisiblePaths,
  hiddenLines: controlledHiddenLines,
  onVisiblePathsChange,
  onHiddenLinesChange,
}: VSCodePreviewCardProps) {
  const tree = useMemo(() => buildMockTree(projectName), [projectName]);
  const allFiles = useMemo(() => collectFileNodes(tree), [tree]);
  const allPaths = useMemo(() => allFiles.map((f) => f.path), [allFiles]);

  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["root", "src", "src-components", "src-lib", "tests"])
  );
  const [internalVisiblePaths, setInternalVisiblePaths] = useState<string[]>(
    () => DEFAULT_PREVIEW_PATHS
  );
  const [internalHiddenLines, setInternalHiddenLines] = useState<
    Record<string, number[]>
  >({});
  const [activePath, setActivePath] = useState<string>("src/index.ts");
  const lastLineActionRef = useRef<{ path: string; line: number } | null>(null);

  const visiblePaths = useMemo(
    () => new Set(controlledVisiblePaths ?? internalVisiblePaths),
    [controlledVisiblePaths, internalVisiblePaths]
  );

  const hiddenLinesMap = controlledHiddenLines ?? internalHiddenLines;

  const updateVisiblePaths = (updater: (prev: Set<string>) => Set<string>) => {
    const next = updater(visiblePaths);
    const serialized = Array.from(next);
    if (onVisiblePathsChange) {
      onVisiblePathsChange(serialized);
    } else {
      setInternalVisiblePaths(serialized);
    }
  };

  const updateHiddenLines = (
    updater: (prev: Record<string, number[]>) => Record<string, number[]>
  ) => {
    const next = updater(hiddenLinesMap);
    if (onHiddenLinesChange) {
      onHiddenLinesChange(next);
    } else {
      setInternalHiddenLines(next);
    }
  };

  const activeFile = useMemo(
    () => allFiles.find((f) => f.path === activePath) ?? allFiles[0],
    [allFiles, activePath]
  );

  const fileContent = useMemo(
    () =>
      getMockFileContent(
        activeFile?.path ?? "src/index.ts",
        projectName,
        language,
        branch
      ),
    [activeFile?.path, projectName, language, branch]
  );

  const codeLines = useMemo(() => fileContent.split("\n"), [fileContent]);
  const activeFilePath = activeFile?.path ?? "src/index.ts";

  const activeHiddenSet = useMemo(
    () => new Set(hiddenLinesMap[activeFilePath] ?? []),
    [hiddenLinesMap, activeFilePath]
  );

  const hiddenLineCount = activeHiddenSet.size;
  const availableLineCount = Math.max(0, codeLines.length - hiddenLineCount);

  const totalHiddenLinesAcrossVisibleFiles = useMemo(
    () =>
      Array.from(visiblePaths).reduce(
        (sum, path) => sum + (hiddenLinesMap[path]?.length ?? 0),
        0
      ),
    [hiddenLinesMap, visiblePaths]
  );

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleFileVisibility = (path: string) => {
    updateVisiblePaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const toggleFolderVisibility = (node: TreeNode) => {
    const paths = collectFilePaths(node);
    updateVisiblePaths((prev) => {
      const next = new Set(prev);
      const allChecked = paths.every((p) => next.has(p));
      if (allChecked) {
        paths.forEach((p) => next.delete(p));
      } else {
        paths.forEach((p) => next.add(p));
      }
      return next;
    });
  };

  const selectAllVisible = () => {
    updateVisiblePaths(() => new Set(allPaths));
  };

  const clearAllVisible = () => {
    updateVisiblePaths(() => new Set());
  };

  const toggleLineAvailability = (lineNumber: number, shiftKey: boolean) => {
    const currentlyHidden = activeHiddenSet.has(lineNumber);
    const shouldHide = !currentlyHidden;

    updateHiddenLines((prev) => {
      const nextSet = new Set(prev[activeFilePath] ?? []);
      const last = lastLineActionRef.current;

      if (shiftKey && last && last.path === activeFilePath) {
        const start = Math.min(last.line, lineNumber);
        const end = Math.max(last.line, lineNumber);
        for (let ln = start; ln <= end; ln += 1) {
          if (shouldHide) nextSet.add(ln);
          else nextSet.delete(ln);
        }
      } else if (shouldHide) {
        nextSet.add(lineNumber);
      } else {
        nextSet.delete(lineNumber);
      }

      const nextMap = { ...prev };
      if (nextSet.size === 0) {
        delete nextMap[activeFilePath];
      } else {
        nextMap[activeFilePath] = Array.from(nextSet).sort((a, b) => a - b);
      }
      return nextMap;
    });

    lastLineActionRef.current = { path: activeFilePath, line: lineNumber };
  };

  const setAllLinesAvailable = () => {
    updateHiddenLines((prev) => {
      if (!(activeFilePath in prev)) return prev;
      const next = { ...prev };
      delete next[activeFilePath];
      return next;
    });
  };

  const hideAllLines = () => {
    updateHiddenLines((prev) => ({
      ...prev,
      [activeFilePath]: codeLines.map((_, idx) => idx + 1),
    }));
  };

  const invertLinesAvailability = () => {
    updateHiddenLines((prev) => {
      const current = new Set(prev[activeFilePath] ?? []);
      const inverted = codeLines
        .map((_, idx) => idx + 1)
        .filter((ln) => !current.has(ln));
      const next = { ...prev };
      if (inverted.length === 0) delete next[activeFilePath];
      else next[activeFilePath] = inverted;
      return next;
    });
  };

  const renderTree = (nodes: TreeNode[], depth = 0) =>
    nodes.map((node) => {
      if (node.type === "folder") {
        const isExpanded = expanded.has(node.id);
        const childPaths = collectFilePaths(node);
        const checkedCount = childPaths.filter((p) =>
          visiblePaths.has(p)
        ).length;
        const isChecked =
          childPaths.length > 0 && checkedCount === childPaths.length;
        const isIndeterminate =
          checkedCount > 0 && checkedCount < childPaths.length;

        return (
          <div key={node.id}>
            <div
              className="group flex h-7 items-center gap-1.5 pr-2.5 text-xs text-fg-muted transition-colors hover:bg-panel-hover/70 hover:text-fg"
              style={{ paddingLeft: `${depth * 12 + 8}px` }}
            >
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                className="flex h-5 w-4 shrink-0 items-center justify-center text-fg-subtle hover:text-fg cursor-pointer"
                aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
              >
                <Octicon
                  name="chevronRight"
                  className={cn(
                    "h-3 w-3 transition-transform duration-150",
                    isExpanded && "rotate-90"
                  )}
                />
              </button>
              <input
                type="checkbox"
                checked={isChecked}
                ref={(el) => {
                  if (el) el.indeterminate = isIndeterminate;
                }}
                onChange={() => toggleFolderVisibility(node)}
                aria-label={`Toggle preview visibility for folder ${node.name}`}
                className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-accent-emphasis"
              />
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-pointer"
              >
                <span className="truncate font-medium text-fg">{node.name}</span>
              </button>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-fg-subtle">
                {checkedCount}/{childPaths.length}
              </span>
            </div>
            {isExpanded && node.children && renderTree(node.children, depth + 1)}
          </div>
        );
      }

      const isActive = activeFile?.path === node.path;
      const isVisible = visiblePaths.has(node.path);
      const ext = node.name.split(".").pop()?.toLowerCase() ?? "";
      const fileHiddenCount = hiddenLinesMap[node.path]?.length ?? 0;
      const fileTotalLines = getMockFileContent(
        node.path,
        projectName,
        language,
        branch
      ).split("\n").length;
      const fileAvailableLines = Math.max(0, fileTotalLines - fileHiddenCount);

      return (
        <div
          key={node.id}
          className={cn(
            "group flex h-7 items-center gap-1.5 pr-2.5 text-xs transition-colors",
            isActive
              ? "bg-accent-subtle text-fg"
              : "text-fg-muted hover:bg-panel-hover/70 hover:text-fg"
          )}
          style={{ paddingLeft: `${depth * 12 + 28}px` }}
        >
          <input
            type="checkbox"
            checked={isVisible}
            onChange={() => toggleFileVisibility(node.path)}
            aria-label={`Allow preview for ${node.path}`}
            className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-accent-emphasis"
          />
          <button
            type="button"
            onClick={() => setActivePath(node.path)}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-pointer"
          >
            <span
              className={cn(
                "w-4 shrink-0 font-mono text-[9px] font-bold uppercase",
                FileBadgeColor(ext)
              )}
            >
              {ext === "tsx"
                ? "TX"
                : ext === "ts"
                ? "TS"
                : ext === "json"
                ? "{}"
                : ext === "md"
                ? "MD"
                : "CF"}
            </span>
            <span className="truncate">{node.name}</span>
          </button>
          {isVisible && (
            <span className="flex shrink-0 items-center gap-1">
              {fileHiddenCount > 0 && (
                <span
                  title={`${fileAvailableLines}/${fileTotalLines} lines available`}
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    fileAvailableLines === 0
                      ? "text-danger-fg"
                      : "text-attention"
                  )}
                >
                  {fileAvailableLines}/{fileTotalLines}
                </span>
              )}
              <Octicon
                name="eye"
                className={cn(
                  "h-3 w-3 shrink-0",
                  fileAvailableLines === 0
                    ? "text-danger-fg"
                    : fileHiddenCount > 0
                    ? "text-attention"
                    : "text-success-fg"
                )}
              />
            </span>
          )}
        </div>
      );
    });

  const activeIsVisible = activeFile ? visiblePaths.has(activeFile.path) : false;

  return (
    <div className="border border-border-muted bg-panel">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-muted px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-fg">
            Preview files &amp; line visibility
          </h3>
          <p className="mt-0.5 text-xs text-fg-muted">
            Select which files and individual code lines stay available in the public preview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-fg-muted tabular-nums">
            {visiblePaths.size}/{allPaths.length} files
          </span>
          {totalHiddenLinesAcrossVisibleFiles > 0 && (
            <>
              <span className="text-border">·</span>
              <span className="font-mono text-attention tabular-nums">
                {totalHiddenLinesAcrossVisibleFiles} hidden line
                {totalHiddenLinesAcrossVisibleFiles === 1 ? "" : "s"}
              </span>
            </>
          )}
          <span className="text-border">|</span>
          <button
            type="button"
            onClick={selectAllVisible}
            className="text-accent hover:underline cursor-pointer"
          >
            All
          </button>
          <button
            type="button"
            onClick={clearAllVisible}
            className="text-fg-muted hover:text-fg cursor-pointer"
          >
            None
          </button>
        </div>
      </div>

      {/* VS Code Window Mockup (600px height) */}
      <div className="flex h-[600px] w-full flex-col bg-[#0d1117]">
        {/* Window Title Bar */}
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-border-muted bg-panel px-3 text-[11px] text-fg-muted">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex items-center gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-danger/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-attention/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/80" />
            </span>
            <span className="truncate font-mono text-fg-subtle">
              {projectName || "project-mockup"} — {activeFile?.path}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-fg-subtle">
            Preview editor
          </span>
        </div>

        {/* Main Workspace Split */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* Left Explorer Sidebar */}
          <aside className="flex max-h-48 w-full shrink-0 flex-col border-b border-border-muted bg-[#010409] sm:max-h-none sm:w-64 sm:border-b-0 sm:border-r">
            <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border-muted bg-panel/40 px-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <Octicon name="repo" className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
                <span className="truncate text-[10px] font-semibold uppercase tracking-widest text-fg-muted">
                  Explorer
                </span>
              </div>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-fg-subtle">
                {visiblePaths.size}/{allPaths.length}
              </span>
            </div>
            <div className="primer-scrollbar flex-1 overflow-y-auto py-1.5">
              {renderTree(tree)}
            </div>
          </aside>

          {/* Right Editor Pane */}
          <div className="flex min-w-0 flex-1 flex-col bg-[#0d1117]">
            {/* Tab Bar */}
            <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border-muted bg-panel">
              <div className="flex h-full min-w-0 items-center border-r border-border-muted border-t-2 border-t-accent bg-[#0d1117] px-3 text-xs font-mono text-fg">
                <span className="truncate">{activeFile?.name}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2 pr-3">
                <span className="hidden md:inline font-mono text-[10px] tabular-nums text-fg-muted">
                  {availableLineCount}/{codeLines.length} lines
                </span>
                {activeFile && (
                  <button
                    type="button"
                    onClick={() => toggleFileVisibility(activeFile.path)}
                    className={cn(
                      "inline-flex items-center gap-1.5 border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap",
                      activeIsVisible
                        ? "border-success-border bg-success-muted text-success-fg"
                        : "border-border bg-transparent text-fg-muted hover:text-fg"
                    )}
                  >
                    <Octicon name="eye" className="h-3 w-3" />
                    {activeIsVisible ? "Visible" : "Hidden"}
                  </button>
                )}
              </div>
            </div>

            {/* Code Viewport */}
            <div className="primer-scrollbar flex flex-1 flex-col overflow-auto">
              {/* Line Selection Control Strip */}
              <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-border-muted bg-[#0d1117]/95 px-3 py-2 backdrop-blur-sm text-[11px]">
                <div className="flex flex-wrap items-center gap-2 text-fg-muted">
                  <span className="font-mono tabular-nums text-fg">
                    {availableLineCount}/{codeLines.length} available
                  </span>
                  {hiddenLineCount > 0 && (
                    <>
                      <span aria-hidden="true" className="text-border">·</span>
                      <span className="font-mono tabular-nums text-danger-fg">
                        {hiddenLineCount} hidden
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="hidden lg:inline text-border">·</span>
                  <span className="hidden lg:inline text-fg-subtle">
                    Click or Shift+click lines to toggle
                  </span>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={setAllLinesAvailable}
                    disabled={hiddenLineCount === 0}
                    className="border border-border-muted bg-panel px-2 py-0.5 text-fg-muted transition-colors hover:border-border-emphasis hover:text-fg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    All lines
                  </button>
                  <button
                    type="button"
                    onClick={hideAllLines}
                    disabled={availableLineCount === 0}
                    className="border border-border-muted bg-panel px-2 py-0.5 text-fg-muted transition-colors hover:border-border-emphasis hover:text-fg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    Hide all
                  </button>
                  <button
                    type="button"
                    onClick={invertLinesAvailability}
                    className="border border-border-muted bg-panel px-2 py-0.5 text-fg-muted transition-colors hover:border-border-emphasis hover:text-fg cursor-pointer whitespace-nowrap"
                  >
                    Invert
                  </button>
                </div>
              </div>

              {!activeIsVisible && activeFile && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-attention/30 bg-attention-muted/40 px-3 py-2 text-[11px] text-attention">
                  <span>
                    This file is currently hidden from preview. Enable it to expose selected lines.
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFileVisibility(activeFile.path)}
                    className="border border-attention/40 bg-panel px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fg hover:border-attention cursor-pointer whitespace-nowrap"
                  >
                    Enable file
                  </button>
                </div>
              )}

              {/* Selectable Code Lines */}
              <div className="py-2 font-mono text-xs leading-6">
                {codeLines.map((line, index) => {
                  const lineNumber = index + 1;
                  const isHidden = activeHiddenSet.has(lineNumber);

                  return (
                    <button
                      key={lineNumber}
                      type="button"
                      onClick={(e) => toggleLineAvailability(lineNumber, e.shiftKey)}
                      aria-pressed={!isHidden}
                      title={
                        isHidden
                          ? `Line ${lineNumber}: Hidden on publish (click to make available)`
                          : `Line ${lineNumber}: Available on publish (click to hide)`
                      }
                      className={cn(
                        "group flex w-full min-w-max items-center px-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-accent-subtle/60",
                        isHidden
                          ? "bg-danger-muted/30 hover:bg-danger-muted/45"
                          : "hover:bg-panel-hover/60"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mr-2.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center border text-[9px] transition-colors",
                          isHidden
                            ? "border-danger-fg/50 bg-transparent text-danger-fg"
                            : "border-accent-emphasis bg-accent-emphasis text-white"
                        )}
                      >
                        {isHidden ? "−" : "✓"}
                      </span>
                      <span
                        className={cn(
                          "mr-4 w-6 shrink-0 select-none text-right tabular-nums",
                          isHidden ? "text-danger-fg/80" : "text-fg-subtle"
                        )}
                      >
                        {lineNumber}
                      </span>
                      <span
                        className={cn(
                          "flex-1 whitespace-pre pr-4 transition-opacity",
                          isHidden
                            ? "text-fg-subtle opacity-45 line-through decoration-danger-fg/40"
                            : getLineColorClass(line)
                        )}
                      >
                        {line || " "}
                      </span>
                      <span
                        className={cn(
                          "ml-auto shrink-0 font-mono text-[9px] uppercase tracking-wider transition-opacity",
                          isHidden
                            ? "text-danger-fg opacity-90"
                            : "text-fg-subtle opacity-0 group-hover:opacity-75"
                        )}
                      >
                        {isHidden ? "Hidden" : "Visible"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="flex h-7 shrink-0 items-center justify-between border-t border-border-muted bg-panel px-3 font-mono text-[10px] text-fg-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Octicon name="gitCommit" className="h-3 w-3 text-accent" />
              {branch || "main"}
            </span>
            <span>{activeFile?.language ?? language ?? "Plain Text"}</span>
          </div>
          <div className="flex items-center gap-3 tabular-nums">
            <span className={hiddenLineCount > 0 ? "text-attention" : "text-fg-muted"}>
              {availableLineCount}/{codeLines.length} lines available
            </span>
            <span className="text-success-fg">
              {visiblePaths.size}/{allPaths.length} files
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
