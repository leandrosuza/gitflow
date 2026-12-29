export interface TreeNode {
  id: string;
  name: string;
  path: string;
  type: "folder" | "file";
  language?: string;
  children?: TreeNode[];
}

export function buildPreviewTree(projectName: string): TreeNode[] {
  return [
    {
      id: "root",
      name: projectName || "project-workspace",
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

export function getPreviewFileContent(
  path: string,
  projectName: string,
  language: string,
  branch: string
): string {
  const safeName = projectName || "project-workspace";

  switch (path) {
    case "README.md":
      return [
        `# ${safeName}`,
        "",
        `> Repository preview synced from GitHub (${branch}).`,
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
        "// Application entry point",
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
        "          Preview component rendered inside the file tree.",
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
      return "// Select a file from the explorer sidebar to preview its content.";
  }
}

export function collectFilePaths(node: TreeNode): string[] {
  if (node.type === "file") return [node.path];
  return node.children?.flatMap(collectFilePaths) ?? [];
}

export function collectFileNodes(nodes: TreeNode[]): TreeNode[] {
  return nodes.flatMap((node) =>
    node.type === "file" ? [node] : collectFileNodes(node.children ?? [])
  );
}

export function getLineColorClass(line: string): string {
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

export function getFileBadgeColor(ext: string): string {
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
