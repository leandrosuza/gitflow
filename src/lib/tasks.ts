"use client";

import { useSyncExternalStore } from "react";

export const CURRENT_USER = {
  name: "Alex Developer",
  username: "alexdev",
  avatar:
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
};

export type TaskStatus = "available" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";
export type ContributionStatus =
  | "pending"
  | "changes_requested"
  | "approved"
  | "rejected";

export interface WorkspaceRepository {
  id: string;
  name: string;
  owner: string;
  language: string;
  languageColor: string;
  defaultBranch: string;
}

export interface TaskSubtask {
  id: string;
  label: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  author: string;
  username: string;
  avatar?: string;
  timestamp: string;
  body: string;
}

export interface TaskActivity {
  id: string;
  type:
    | "created"
    | "claimed"
    | "released"
    | "completed"
    | "commented"
    | "updated"
    | "pr_submitted"
    | "pr_approved"
    | "pr_changes_requested"
    | "pr_rejected";
  user: string;
  detail?: string;
  timestamp: string;
}

export interface DiffLine {
  type: "context" | "add" | "del";
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface DiffHunk {
  header: string;
  lines: DiffLine[];
}

export interface ChangedFile {
  path: string;
  status: "added" | "modified" | "deleted";
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
}

export interface RequestCommit {
  sha: string;
  message: string;
  author: string;
  timestamp: string;
}

export interface RequestCheck {
  name: string;
  status: "passed" | "warning" | "failed";
  duration: string;
}

export interface RequestReview {
  id: string;
  reviewer: string;
  username: string;
  decision: "approved" | "changes_requested" | "rejected" | "commented";
  comment: string;
  filePath?: string;
  lineNumber?: number;
  timestamp: string;
}

export interface ContributionRequest {
  id: string;
  number: number;
  title: string;
  summary: string;
  branch: string;
  targetBranch: string;
  commitSha: string;
  submittedAt: string;
  status: ContributionStatus;
  author: {
    name: string;
    username: string;
    avatar?: string;
    role: string;
  };
  checks: RequestCheck[];
  commits: RequestCommit[];
  files: ChangedFile[];
  reviews: RequestReview[];
}

export interface TaskDetail {
  id: string;
  title: string;
  summary: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string | null;
  assigneeUsername?: string;
  createdAt: string;
  dueDate: string;
  estimate: string;
  repository: string;
  projectId: string;
  tags: string[];
  createdBy: {
    name: string;
    username: string;
    avatar?: string;
  };
  claimedAt?: string;
  completedAt?: string;
  subtasks: TaskSubtask[];
  comments: TaskComment[];
  activities: TaskActivity[];
  requests: ContributionRequest[];
}

export const WORKSPACE_REPOSITORIES: WorkspaceRepository[] = [
  {
    id: "pub-1",
    owner: "alexdev",
    name: "react-architecture",
    language: "TypeScript",
    languageColor: "#3178c6",
    defaultBranch: "main",
  },
  {
    id: "pub-2",
    owner: "alexdev",
    name: "ai-toolkit",
    language: "Python",
    languageColor: "#3572a5",
    defaultBranch: "main",
  },
  {
    id: "pub-3",
    owner: "alexdev",
    name: "design-system",
    language: "CSS",
    languageColor: "#563d7c",
    defaultBranch: "release",
  },
  {
    id: "pub-4",
    owner: "alexdev",
    name: "microservices-patterns",
    language: "Go",
    languageColor: "#00add8",
    defaultBranch: "main",
  },
  {
    id: "gh-1",
    owner: "alexdev",
    name: "rust-cli-starter",
    language: "Rust",
    languageColor: "#dea584",
    defaultBranch: "main",
  },
  {
    id: "gh-2",
    owner: "alexdev",
    name: "edge-latency-profiler",
    language: "TypeScript",
    languageColor: "#3178c6",
    defaultBranch: "main",
  },
  {
    id: "gh-3",
    owner: "alexdev",
    name: "graphql-federation",
    language: "TypeScript",
    languageColor: "#3178c6",
    defaultBranch: "main",
  },
  {
    id: "gh-4",
    owner: "alexdev",
    name: "k8s-zero-downtime",
    language: "Go",
    languageColor: "#00add8",
    defaultBranch: "main",
  },
  {
    id: "gh-5",
    owner: "alexdev",
    name: "internal-billing-ledger",
    language: "Python",
    languageColor: "#3572a5",
    defaultBranch: "develop",
  },
];

export const TASKS_DATA: TaskDetail[] = [
  // ---- Community Tasks Published by Other Users ----
  {
    id: "1",
    title: "Implement authentication system",
    summary: "Create login and registration flow with JWT tokens and RBAC guards",
    description:
      "Build the end-to-end authentication and session lifecycle for the API gateway and web client. The implementation must enforce strict token rotation, email verification, and role-based access control without blocking SSR hydration.",
    status: "available",
    priority: "high",
    assignee: null,
    createdAt: "Dec 14, 2024",
    dueDate: "Dec 22, 2024",
    estimate: "5 pts",
    repository: "react-architecture",
    projectId: "pub-1",
    tags: ["backend", "security", "auth"],
    createdBy: {
      name: "Daniel Brooks",
      username: "danielbrooks",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    },
    subtasks: [
      {
        id: "s1",
        label: "User registration endpoint with email format validation",
        completed: true,
      },
      {
        id: "s2",
        label: "Sign-in handler with signed short-lived JWT access tokens",
        completed: false,
      },
      {
        id: "s3",
        label: "Password reset token issuance and expiry check",
        completed: false,
      },
    ],
    comments: [
      {
        id: "c1",
        author: "Daniel Brooks",
        username: "danielbrooks",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
        timestamp: "Dec 14, 2024 · 2:15 PM",
        body: "Make sure refresh cookies use HttpOnly and SameSite=Lax so server actions can validate sessions cleanly.",
      },
    ],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "danielbrooks",
        detail: "published task linked to react-architecture",
        timestamp: "Dec 14, 2024 · 10:30 AM",
      },
    ],
    requests: [
      {
        id: "pr-112",
        number: 112,
        title: "feat(auth): initial JWT helper and login validation",
        summary:
          "Added signAccessToken utility using jose and updated login validation schema.",
        branch: "feat/jwt-auth",
        targetBranch: "main",
        commitSha: "41b9e02",
        submittedAt: "3 hours ago",
        status: "pending",
        author: {
          name: "Sarah Chen",
          username: "sarahchen",
          avatar:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
          role: "Contributor",
        },
        checks: [
          { name: "TypeScript check", status: "passed", duration: "10s" },
          { name: "Unit tests (12/12)", status: "passed", duration: "14s" },
        ],
        commits: [
          {
            sha: "41b9e02",
            message: "feat(auth): add signAccessToken and verifyAccessToken helpers",
            author: "sarahchen",
            timestamp: "3 hours ago",
          },
        ],
        files: [
          {
            path: "src/lib/auth/jwt.ts",
            status: "added",
            additions: 8,
            deletions: 0,
            hunks: [
              {
                header: "@@ -0,0 +1,8 @@",
                lines: [
                  {
                    type: "add",
                    newLine: 1,
                    content: 'import { SignJWT, jwtVerify } from "jose";',
                  },
                  {
                    type: "add",
                    newLine: 2,
                    content:
                      "const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);",
                  },
                  {
                    type: "add",
                    newLine: 3,
                    content:
                      "export async function signAccessToken(userId: string) {",
                  },
                  {
                    type: "add",
                    newLine: 4,
                    content:
                      '  return new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" }).sign(SECRET);',
                  },
                  { type: "add", newLine: 5, content: "}" },
                ],
              },
            ],
          },
        ],
        reviews: [],
      },
    ],
  },
  {
    id: "2",
    title: "Design dashboard UI",
    summary: "Create wireframes and responsive dark-theme tokens for workspace",
    description:
      "Establish a dark-first Primer-aligned layout for the engineering workspace dashboard. Focus on clean typographic hierarchy, tabular numerals across KPI strips, and keyboard-accessible filter controls.",
    status: "in_progress",
    priority: "medium",
    assignee: "Jordan Lee",
    assigneeUsername: "jordanlee",
    createdAt: "Dec 13, 2024",
    dueDate: "Dec 20, 2024",
    estimate: "3 pts",
    repository: "design-system",
    projectId: "pub-3",
    tags: ["frontend", "design", "ui"],
    createdBy: {
      name: "Emily Carter",
      username: "emilycarter",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    },
    claimedAt: "Dec 14, 2024",
    subtasks: [
      {
        id: "s1",
        label: "Audit existing surface and border tokens for dark contrast",
        completed: true,
      },
      {
        id: "s2",
        label: "Standardize 2-column detail layout and responsive breakpoints",
        completed: false,
      },
    ],
    comments: [],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "emilycarter",
        detail: "published task linked to design-system",
        timestamp: "Dec 13, 2024 · 9:00 AM",
      },
    ],
    requests: [],
  },
  {
    id: "3",
    title: "Write unit tests for API",
    summary: "Add comprehensive test coverage for all REST endpoints",
    description:
      "Add deterministic unit and integration test suites covering validation errors, pagination cursors, and authorization guards across all REST handlers before the v2.5 release freeze.",
    status: "available",
    priority: "medium",
    assignee: null,
    createdAt: "Dec 12, 2024",
    dueDate: "Dec 24, 2024",
    estimate: "5 pts",
    repository: "edge-latency-profiler",
    projectId: "gh-2",
    tags: ["testing", "backend"],
    createdBy: {
      name: "Liam Parker",
      username: "liamparker",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    },
    subtasks: [
      {
        id: "s1",
        label: "Mock repository fixture helpers for isolated runs",
        completed: true,
      },
      {
        id: "s2",
        label: "Cover 4xx validation and 403 permission branches",
        completed: false,
      },
    ],
    comments: [],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "liamparker",
        detail: "published task linked to edge-latency-profiler",
        timestamp: "Dec 12, 2024 · 4:10 PM",
      },
    ],
    requests: [],
  },
  {
    id: "5",
    title: "Add dark mode support",
    summary: "Implement theme switching for light and dark modes",
    description:
      "Ensure every surface, border, and semantic badge maps cleanly to theme tokens without contrast regressions or flash-of-unstyled-theme on initial load.",
    status: "available",
    priority: "low",
    assignee: null,
    createdAt: "Dec 15, 2024",
    dueDate: "Dec 28, 2024",
    estimate: "2 pts",
    repository: "design-system",
    projectId: "pub-3",
    tags: ["frontend", "ui"],
    createdBy: {
      name: "Hannah Kim",
      username: "hannahkim",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    },
    subtasks: [
      {
        id: "s1",
        label: "Verify contrast ratios on muted and subtle foreground tokens",
        completed: false,
      },
      {
        id: "s2",
        label: "Persist user theme preference cleanly",
        completed: false,
      },
    ],
    comments: [],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "hannahkim",
        detail: "published task linked to design-system",
        timestamp: "Dec 15, 2024 · 8:20 AM",
      },
    ],
    requests: [],
  },

  // ---- My Published Tasks (Owned by Alex Developer @alexdev) ----
  {
    id: "6",
    title: "Migrate edge rate-limiter & RBAC middleware",
    summary: "Enforce sliding-window rate limits and signed JWT verification on edge routes",
    description:
      "Refactor the edge middleware pipeline so protected API routes enforce signed JWT claims, HttpOnly refresh token rotation, and sliding-window throttling without adding latency to static assets.",
    status: "in_progress",
    priority: "high",
    assignee: "Sarah Chen",
    assigneeUsername: "sarahchen",
    createdAt: "Dec 14, 2024",
    dueDate: "Dec 21, 2024",
    estimate: "5 pts",
    repository: "react-architecture",
    projectId: "pub-1",
    tags: ["security", "middleware", "edge"],
    createdBy: CURRENT_USER,
    claimedAt: "Dec 14, 2024",
    subtasks: [
      {
        id: "s1",
        label: "Verify short-lived JWT access tokens in stateless edge helper",
        completed: true,
      },
      {
        id: "s2",
        label: "Handle expired tokens cleanly with redirect or 401 JSON",
        completed: false,
      },
      {
        id: "s3",
        label: "Add regression tests for maintainer/admin route guards",
        completed: true,
      },
    ],
    comments: [
      {
        id: "c1",
        author: "Alex Developer",
        username: "alexdev",
        avatar: CURRENT_USER.avatar,
        timestamp: "Dec 14, 2024 · 2:15 PM",
        body: "Please verify expired JWTs redirect cleanly to /login for browser navigations and return 401 for /api/* routes.",
      },
    ],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "alexdev",
        detail: "published task linked to react-architecture",
        timestamp: "Dec 14, 2024 · 10:30 AM",
      },
      {
        id: "a2",
        type: "pr_submitted",
        user: "sarahchen",
        detail: "submitted request #142 (feat/jwt-rotation)",
        timestamp: "Dec 15, 2024 · 9:10 AM",
      },
      {
        id: "a3",
        type: "pr_submitted",
        user: "marcusj",
        detail: "submitted request #145 (fix/rbac-route-guard)",
        timestamp: "Dec 15, 2024 · 11:45 AM",
      },
    ],
    requests: [
      {
        id: "pr-142",
        number: 142,
        title: "feat(auth): JWT signing, HttpOnly refresh rotation & login route",
        summary:
          "Implemented stateless HS256 JWT token issuance with 15-minute access TTL and HttpOnly refresh cookie rotation. Added timing-safe password comparison and structured 401 responses.",
        branch: "feat/jwt-rotation",
        targetBranch: "main",
        commitSha: "8f3a29c",
        submittedAt: "2 hours ago",
        status: "pending",
        author: {
          name: "Sarah Chen",
          username: "sarahchen",
          avatar:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
          role: "Core Contributor",
        },
        checks: [
          { name: "TypeScript check", status: "passed", duration: "11s" },
          { name: "Unit tests (24/24)", status: "passed", duration: "18s" },
          { name: "Security audit", status: "passed", duration: "6s" },
        ],
        commits: [
          {
            sha: "41b9e02",
            message: "feat(auth): add signAccessToken and verifyAccessToken helpers",
            author: "sarahchen",
            timestamp: "3 hours ago",
          },
          {
            sha: "8f3a29c",
            message: "feat(api): set HttpOnly refresh cookie and rotate session family",
            author: "sarahchen",
            timestamp: "2 hours ago",
          },
        ],
        files: [
          {
            path: "src/lib/auth/jwt.ts",
            status: "added",
            additions: 12,
            deletions: 0,
            hunks: [
              {
                header: "@@ -0,0 +1,12 @@",
                lines: [
                  {
                    type: "add",
                    newLine: 1,
                    content: 'import { SignJWT, jwtVerify } from "jose";',
                  },
                  {
                    type: "add",
                    newLine: 2,
                    content:
                      "const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);",
                  },
                  { type: "add", newLine: 3, content: "" },
                  {
                    type: "add",
                    newLine: 4,
                    content:
                      "export async function signAccessToken(userId: string, role: string) {",
                  },
                  {
                    type: "add",
                    newLine: 5,
                    content:
                      '  return new SignJWT({ sub: userId, role }).setProtectedHeader({ alg: "HS256" })',
                  },
                  {
                    type: "add",
                    newLine: 6,
                    content:
                      '    .setIssuedAt().setExpirationTime("15m").sign(SECRET);',
                  },
                  { type: "add", newLine: 7, content: "}" },
                  { type: "add", newLine: 8, content: "" },
                  {
                    type: "add",
                    newLine: 9,
                    content:
                      "export async function verifyAccessToken(token: string) {",
                  },
                  {
                    type: "add",
                    newLine: 10,
                    content: "  const { payload } = await jwtVerify(token, SECRET);",
                  },
                  {
                    type: "add",
                    newLine: 11,
                    content:
                      "  return { userId: String(payload.sub), role: String(payload.role) };",
                  },
                  { type: "add", newLine: 12, content: "}" },
                ],
              },
            ],
          },
          {
            path: "src/app/api/auth/login/route.ts",
            status: "modified",
            additions: 8,
            deletions: 2,
            hunks: [
              {
                header: "@@ -18,10 +18,15 @@ export async function POST(req: Request) {",
                lines: [
                  {
                    type: "context",
                    oldLine: 18,
                    newLine: 18,
                    content: "  const user = await findUserByEmail(email);",
                  },
                  {
                    type: "del",
                    oldLine: 19,
                    content:
                      '  if (!user) return Response.json({ error: "Not found" }, { status: 404 });',
                  },
                  {
                    type: "add",
                    newLine: 19,
                    content:
                      '  if (!user || !(await verifyPassword(password, user.hash))) {',
                  },
                  {
                    type: "add",
                    newLine: 20,
                    content:
                      '    return Response.json({ error: "Invalid credentials" }, { status: 401 });',
                  },
                  { type: "add", newLine: 21, content: "  }" },
                  {
                    type: "del",
                    oldLine: 20,
                    content: "  const token = createLegacyCookie(user.id);",
                  },
                  {
                    type: "add",
                    newLine: 22,
                    content:
                      "  const accessToken = await signAccessToken(user.id, user.role);",
                  },
                  {
                    type: "add",
                    newLine: 23,
                    content:
                      "  const res = Response.json({ user: { id: user.id, role: user.role } });",
                  },
                  {
                    type: "add",
                    newLine: 24,
                    content:
                      '  res.headers.append("Set-Cookie", serializeRefreshCookie(user.id));',
                  },
                  {
                    type: "context",
                    oldLine: 22,
                    newLine: 25,
                    content: "  return res;",
                  },
                ],
              },
            ],
          },
        ],
        reviews: [
          {
            id: "rev-1",
            reviewer: "Alex Developer",
            username: "alexdev",
            decision: "commented",
            comment:
              "Good timing-safe fix on the login route so we no longer leak user existence via 404.",
            filePath: "src/app/api/auth/login/route.ts",
            lineNumber: 19,
            timestamp: "1 hour ago",
          },
        ],
      },
      {
        id: "pr-145",
        number: 145,
        title: "fix(rbac): enforce admin & maintainer route guard in middleware",
        summary:
          "Added role-based route protection in Next.js middleware for `/settings/org` and `/api/admin/*` endpoints with fallback redirect.",
        branch: "fix/rbac-route-guard",
        targetBranch: "main",
        commitSha: "c9d17b2",
        submittedAt: "45 mins ago",
        status: "changes_requested",
        author: {
          name: "Marcus Johnson",
          username: "marcusj",
          avatar:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
          role: "Backend Engineer",
        },
        checks: [
          { name: "TypeScript check", status: "passed", duration: "9s" },
          { name: "Unit tests (16/17)", status: "warning", duration: "14s" },
        ],
        commits: [
          {
            sha: "c9d17b2",
            message: "fix(rbac): guard admin API endpoints in middleware.ts",
            author: "marcusj",
            timestamp: "45 mins ago",
          },
        ],
        files: [
          {
            path: "src/middleware.ts",
            status: "modified",
            additions: 6,
            deletions: 1,
            hunks: [
              {
                header: "@@ -10,8 +10,13 @@ export async function middleware(req: NextRequest) {",
                lines: [
                  {
                    type: "context",
                    oldLine: 10,
                    newLine: 10,
                    content:
                      '  const token = req.cookies.get("gf_access")?.value;',
                  },
                  {
                    type: "del",
                    oldLine: 11,
                    content: "  if (!token) return NextResponse.next();",
                  },
                  {
                    type: "add",
                    newLine: 11,
                    content:
                      '  if (!token) return NextResponse.redirect(new URL("/login", req.url));',
                  },
                  {
                    type: "add",
                    newLine: 12,
                    content:
                      "  const session = await verifyAccessToken(token);",
                  },
                  {
                    type: "add",
                    newLine: 13,
                    content:
                      '  if (req.nextUrl.pathname.startsWith("/api/admin") && session.role !== "admin") {',
                  },
                  {
                    type: "add",
                    newLine: 14,
                    content:
                      '    return NextResponse.json({ error: "Forbidden" }, { status: 403 });',
                  },
                  { type: "add", newLine: 15, content: "  }" },
                ],
              },
            ],
          },
        ],
        reviews: [
          {
            id: "rev-2",
            reviewer: "Alex Developer",
            username: "alexdev",
            decision: "changes_requested",
            comment:
              "Please wrap verifyAccessToken in try/catch so an expired token redirects to /login instead of throwing 500.",
            filePath: "src/middleware.ts",
            lineNumber: 12,
            timestamp: "25 mins ago",
          },
        ],
      },
    ],
  },
  {
    id: "7",
    title: "Build GraphQL schema composition check",
    summary: "Validate subgraph compatibility before supergraph deploys in CI",
    description:
      "Implement a deterministic CLI check that diffs incoming subgraph SDL against the production supergraph registry and flags breaking field removals before deployment.",
    status: "available",
    priority: "medium",
    assignee: null,
    createdAt: "Dec 15, 2024",
    dueDate: "Dec 27, 2024",
    estimate: "3 pts",
    repository: "graphql-federation",
    projectId: "gh-3",
    tags: ["graphql", "ci", "typescript"],
    createdBy: CURRENT_USER,
    subtasks: [
      {
        id: "s1",
        label: "Parse local subgraph SDL and compare against registry snapshot",
        completed: true,
      },
      {
        id: "s2",
        label: "Emit actionable non-zero exit report for breaking field deletions",
        completed: false,
      },
    ],
    comments: [],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "alexdev",
        detail: "published task linked to graphql-federation",
        timestamp: "Dec 15, 2024 · 8:45 AM",
      },
      {
        id: "a2",
        type: "pr_submitted",
        user: "davidkim",
        detail: "submitted request #151 (feat/schema-diff-check)",
        timestamp: "Dec 15, 2024 · 9:20 AM",
      },
    ],
    requests: [
      {
        id: "pr-151",
        number: 151,
        title: "feat(cli): detect breaking subgraph field deletions in CI",
        summary:
          "Compares baseline and candidate GraphQL SDL ASTs and outputs exact type/field diffs with non-zero exit code when breaking changes exist.",
        branch: "feat/schema-diff-check",
        targetBranch: "main",
        commitSha: "5e8b110",
        submittedAt: "35 mins ago",
        status: "pending",
        author: {
          name: "David Kim",
          username: "davidkim",
          avatar:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
          role: "Contributor",
        },
        checks: [
          { name: "TypeScript check", status: "passed", duration: "8s" },
          { name: "CLI integration tests", status: "passed", duration: "15s" },
        ],
        commits: [
          {
            sha: "5e8b110",
            message: "feat(cli): add SDL breaking-change detector",
            author: "davidkim",
            timestamp: "35 mins ago",
          },
        ],
        files: [
          {
            path: "src/cli/check-schema.ts",
            status: "added",
            additions: 7,
            deletions: 0,
            hunks: [
              {
                header: "@@ -0,0 +1,7 @@",
                lines: [
                  {
                    type: "add",
                    newLine: 1,
                    content:
                      'import { buildSchema, findBreakingChanges } from "graphql";',
                  },
                  {
                    type: "add",
                    newLine: 2,
                    content:
                      "export function checkSubgraphCompatibility(baseSdl: string, nextSdl: string) {",
                  },
                  {
                    type: "add",
                    newLine: 3,
                    content:
                      "  return findBreakingChanges(buildSchema(baseSdl), buildSchema(nextSdl));",
                  },
                  { type: "add", newLine: 4, content: "}" },
                ],
              },
            ],
          },
        ],
        reviews: [],
      },
    ],
  },
  {
    id: "4",
    title: "Optimize database queries",
    summary: "Improve performance of slow queries and add proper indexing",
    description:
      "Profile top N+1 read queries in the activity feed and add composite B-tree indexes for `(team_id, created_at DESC)` lookups to keep P95 latency under 35ms.",
    status: "completed",
    priority: "high",
    assignee: "Elena Rodriguez",
    assigneeUsername: "elenarod",
    createdAt: "Dec 10, 2024",
    dueDate: "Dec 14, 2024",
    estimate: "8 pts",
    repository: "microservices-patterns",
    projectId: "pub-4",
    tags: ["database", "performance"],
    createdBy: CURRENT_USER,
    claimedAt: "Dec 11, 2024",
    completedAt: "Dec 13, 2024",
    subtasks: [
      {
        id: "s1",
        label: "Capture EXPLAIN ANALYZE baseline on staging snapshot",
        completed: true,
      },
      {
        id: "s2",
        label: "Create composite index on activity_events(team_id, created_at)",
        completed: true,
      },
      {
        id: "s3",
        label: "Verify P95 query latency improvement in telemetry",
        completed: true,
      },
    ],
    comments: [
      {
        id: "c1",
        author: "Elena Rodriguez",
        username: "elenarod",
        avatar:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
        timestamp: "Dec 13, 2024 · 3:40 PM",
        body: "Composite index reduced feed query time from 184ms down to 11ms on 1M rows.",
      },
    ],
    activities: [
      {
        id: "a1",
        type: "created",
        user: "alexdev",
        detail: "published task linked to microservices-patterns",
        timestamp: "Dec 10, 2024 · 1:00 PM",
      },
      {
        id: "a2",
        type: "pr_submitted",
        user: "elenarod",
        detail: "submitted request #84 (perf/activity-composite-index)",
        timestamp: "Dec 12, 2024 · 4:30 PM",
      },
      {
        id: "a3",
        type: "pr_approved",
        user: "alexdev",
        detail: "approved and merged request #84",
        timestamp: "Dec 13, 2024 · 3:55 PM",
      },
      {
        id: "a4",
        type: "completed",
        user: "alexdev",
        detail: "marked this task as completed",
        timestamp: "Dec 13, 2024 · 4:00 PM",
      },
    ],
    requests: [
      {
        id: "pr-84",
        number: 84,
        title: "perf(db): add composite index on activity_events(team_id, created_at DESC)",
        summary:
          "Adds CONCURRENTLY created composite index to avoid table lock during migration and eliminates sequential scan on feed pagination.",
        branch: "perf/activity-composite-index",
        targetBranch: "main",
        commitSha: "f3219bc",
        submittedAt: "Dec 12, 2024",
        status: "approved",
        author: {
          name: "Elena Rodriguez",
          username: "elenarod",
          avatar:
            "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
          role: "Systems Engineer",
        },
        checks: [
          { name: "Migration dry-run", status: "passed", duration: "7s" },
          { name: "Go test suite", status: "passed", duration: "19s" },
        ],
        commits: [
          {
            sha: "f3219bc",
            message: "perf(db): add concurrent composite index migration 0042",
            author: "elenarod",
            timestamp: "Dec 12, 2024",
          },
        ],
        files: [
          {
            path: "migrations/0042_activity_composite_idx.sql",
            status: "added",
            additions: 2,
            deletions: 0,
            hunks: [
              {
                header: "@@ -0,0 +1,2 @@",
                lines: [
                  {
                    type: "add",
                    newLine: 1,
                    content:
                      "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_activity_team_created",
                  },
                  {
                    type: "add",
                    newLine: 2,
                    content:
                      "  ON activity_events (team_id, created_at DESC);",
                  },
                ],
              },
            ],
          },
        ],
        reviews: [
          {
            id: "rev-84",
            reviewer: "Alex Developer",
            username: "alexdev",
            decision: "approved",
            comment:
              "Clean zero-downtime index migration. P95 latency looks great.",
            timestamp: "Dec 13, 2024 · 3:55 PM",
          },
        ],
      },
    ],
  },
];

const STORAGE_KEY = "gitflow_tasks_v3";
const TASKS_UPDATED_EVENT = "gitflow-tasks-updated";

let cachedTasks: TaskDetail[] | null = null;

function readTasksSnapshot(): TaskDetail[] {
  if (typeof window === "undefined") return TASKS_DATA;
  if (cachedTasks) return cachedTasks;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TaskDetail[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedTasks = parsed;
        return cachedTasks;
      }
    }
  } catch {
    // ignore storage errors
  }
  cachedTasks = TASKS_DATA;
  return cachedTasks;
}

function getServerTasksSnapshot(): TaskDetail[] {
  return TASKS_DATA;
}

function subscribeTasksStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleCustomUpdate = () => onStoreChange();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedTasks = null;
      onStoreChange();
    }
  };
  window.addEventListener(TASKS_UPDATED_EVENT, handleCustomUpdate);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(TASKS_UPDATED_EVENT, handleCustomUpdate);
    window.removeEventListener("storage", handleStorage);
  };
}

export function writeTasksStore(nextTasks: TaskDetail[]) {
  cachedTasks = nextTasks;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new Event(TASKS_UPDATED_EVENT));
  }
}

export function updateStoredTask(
  taskId: string,
  updater: (task: TaskDetail) => TaskDetail
) {
  const current = readTasksSnapshot();
  const exists = current.some((t) => t.id === taskId);
  if (!exists) return;
  const next = current.map((task) => (task.id === taskId ? updater(task) : task));
  writeTasksStore(next);
}

export function prependStoredTask(newTask: TaskDetail) {
  const current = readTasksSnapshot();
  writeTasksStore([newTask, ...current]);
}

export function useTasksStore(): TaskDetail[] {
  return useSyncExternalStore(
    subscribeTasksStore,
    readTasksSnapshot,
    getServerTasksSnapshot
  );
}

export function findTaskById(
  id: string | undefined,
  tasksList: TaskDetail[] = TASKS_DATA
): TaskDetail {
  if (!id) return tasksList[0] ?? TASKS_DATA[0];
  return tasksList.find((task) => task.id === id) ?? tasksList[0] ?? TASKS_DATA[0];
}
