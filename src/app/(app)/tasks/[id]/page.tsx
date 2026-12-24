"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CURRENT_USER,
  findTaskById,
  updateStoredTask,
  useTasksStore,
  WORKSPACE_REPOSITORIES,
  type ContributionRequest,
  type ContributionStatus,
  type DiffLine,
  type TaskActivity,
  type TaskDetail,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";

type WorkspaceTab = "requests" | "discussion" | "activity";
type RequestFilter = "all" | ContributionStatus;
type InspectorSubTab = "files" | "commits" | "reviews";
type DiffMode = "unified" | "split";

const STATUS_META: Record<
  TaskStatus,
  { label: string; colorClass: string; icon: "circle" | "issueOpened" | "check" }
> = {
  available: {
    label: "Open",
    colorClass: "text-fg-muted",
    icon: "circle",
  },
  in_progress: {
    label: "In Progress",
    colorClass: "text-attention",
    icon: "issueOpened",
  },
  completed: {
    label: "Completed",
    colorClass: "text-success-fg",
    icon: "check",
  },
};

const PRIORITY_META: Record<TaskPriority, { label: string; colorClass: string }> = {
  low: { label: "Low priority", colorClass: "text-fg-muted" },
  medium: { label: "Medium priority", colorClass: "text-attention" },
  high: { label: "High priority", colorClass: "text-danger-fg" },
};

const REQUEST_STATUS_META: Record<
  ContributionStatus,
  {
    label: string;
    colorClass: string;
    icon: "gitPullRequest" | "pencil" | "check" | "x";
  }
> = {
  pending: {
    label: "Pending Review",
    colorClass: "text-accent",
    icon: "gitPullRequest",
  },
  changes_requested: {
    label: "Changes Requested",
    colorClass: "text-attention",
    icon: "pencil",
  },
  approved: {
    label: "Approved & Merged",
    colorClass: "text-success-fg",
    icon: "check",
  },
  rejected: {
    label: "Rejected",
    colorClass: "text-danger-fg",
    icon: "x",
  },
};

function formatNowTimestamp(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildSplitPairs(lines: DiffLine[]) {
  const pairs: { left: DiffLine | null; right: DiffLine | null }[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.type === "context") {
      pairs.push({ left: line, right: line });
      i += 1;
    } else if (line.type === "del") {
      const next = lines[i + 1];
      if (next && next.type === "add") {
        pairs.push({ left: line, right: next });
        i += 2;
      } else {
        pairs.push({ left: line, right: null });
        i += 1;
      }
    } else {
      pairs.push({ left: null, right: line });
      i += 1;
    }
  }
  return pairs;
}

function TaskDetailContent({
  task,
  allTasks,
}: {
  task: TaskDetail;
  allTasks: TaskDetail[];
}) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("requests");
  const [requestFilter, setRequestFilter] = useState<RequestFilter>("all");
  const [requestQuery, setRequestQuery] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    task.requests[0]?.id ?? null
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorSubTab>("files");
  const [diffMode, setDiffMode] = useState<DiffMode>("unified");
  const [selectedFilePath, setSelectedFilePath] = useState<string>("all");
  const [collapsedFiles, setCollapsedFiles] = useState<Record<string, boolean>>({});

  const [inlineTarget, setInlineTarget] = useState<{
    filePath: string;
    lineNumber: number;
  } | null>(null);
  const [inlineCommentText, setInlineCommentText] = useState("");

  const [reviewComment, setReviewComment] = useState("");
  const [reviewFeedbackNotice, setReviewFeedbackNotice] = useState<string | null>(
    null
  );
  const [completeOnApprove, setCompleteOnApprove] = useState(
    task.status !== "completed"
  );

  const [newSubtaskLabel, setNewSubtaskLabel] = useState("");
  const [newComment, setNewComment] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [prForm, setPrForm] = useState({
    title: "",
    branch: "feat/task-solution",
    filePath: "src/index.ts",
    summary: "",
    codeSnippet: "export function resolveTask() {\n  return true;\n}",
  });

  const isOwner = task.createdBy.username === CURRENT_USER.username;
  const taskBackPath = `/tasks/${task.id}`;

  const completedSubtasks = useMemo(
    () => task.subtasks.filter((item) => item.completed).length,
    [task.subtasks]
  );

  const completionPercent = useMemo(() => {
    if (task.subtasks.length === 0) return 0;
    return Math.round((completedSubtasks / task.subtasks.length) * 100);
  }, [completedSubtasks, task.subtasks.length]);

  const pendingRequestsCount = useMemo(
    () =>
      task.requests.filter(
        (r) => r.status === "pending" || r.status === "changes_requested"
      ).length,
    [task.requests]
  );

  const approvedRequestsCount = useMemo(
    () => task.requests.filter((r) => r.status === "approved").length,
    [task.requests]
  );

  const filteredRequests = useMemo(() => {
    const q = requestQuery.trim().toLowerCase();
    return task.requests.filter((req) => {
      const matchesStatus =
        requestFilter === "all" || req.status === requestFilter;
      const matchesQuery =
        !q ||
        req.title.toLowerCase().includes(q) ||
        String(req.number).includes(q) ||
        req.author.name.toLowerCase().includes(q) ||
        req.author.username.toLowerCase().includes(q) ||
        req.branch.toLowerCase().includes(q) ||
        req.files.some((file) => file.path.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [requestFilter, requestQuery, task.requests]);

  const activeRequest: ContributionRequest | null = useMemo(() => {
    if (filteredRequests.length === 0) return null;
    return (
      filteredRequests.find((r) => r.id === selectedRequestId) ??
      filteredRequests[0]
    );
  }, [filteredRequests, selectedRequestId]);

  const relatedTasks = useMemo(
    () => allTasks.filter((other) => other.id !== task.id).slice(0, 3),
    [allTasks, task.id]
  );

  const makeActivity = (
    type: TaskActivity["type"],
    detail?: string
  ): TaskActivity => ({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    user: "alexdev",
    detail,
    timestamp: formatNowTimestamp(),
  });

  const handleStatusChange = (nextStatus: TaskStatus) => {
    if (nextStatus === task.status) return;
    const now = formatNowTimestamp();
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      status: nextStatus,
      completedAt: nextStatus === "completed" ? now : undefined,
      claimedAt:
        nextStatus === "in_progress" ? prev.claimedAt ?? now : prev.claimedAt,
      activities: [
        makeActivity(
          nextStatus === "completed" ? "completed" : "updated",
          nextStatus === "completed"
            ? "marked this task as completed"
            : `set status to ${STATUS_META[nextStatus].label}`
        ),
        ...prev.activities,
      ],
    }));
  };

  const handlePriorityChange = (nextPriority: TaskPriority) => {
    if (nextPriority === task.priority) return;
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      priority: nextPriority,
      activities: [
        makeActivity("updated", `set priority to ${nextPriority}`),
        ...prev.activities,
      ],
    }));
  };

  const handleRepositoryChange = (repoId: string) => {
    const repo = WORKSPACE_REPOSITORIES.find((r) => r.id === repoId);
    if (!repo || repo.id === task.projectId) return;
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      repository: repo.name,
      projectId: repo.id,
      activities: [
        makeActivity("updated", `linked repository ${repo.name}`),
        ...prev.activities,
      ],
    }));
  };

  const handleToggleSubtask = (subtaskId: string) => {
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((item) =>
        item.id === subtaskId ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newSubtaskLabel.trim();
    if (!label) return;
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      subtasks: [
        ...prev.subtasks,
        { id: `sub-${Date.now()}`, label, completed: false },
      ],
    }));
    setNewSubtaskLabel("");
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const body = newComment.trim();
    if (!body) return;
    const now = formatNowTimestamp();
    updateStoredTask(task.id, (prev) => ({
      ...prev,
      comments: [
        ...prev.comments,
        {
          id: `comment-${Date.now()}`,
          author: "Alex Developer",
          username: "alexdev",
          avatar:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
          timestamp: now,
          body,
        },
      ],
      activities: [makeActivity("commented", "added a task comment"), ...prev.activities],
    }));
    setNewComment("");
  };

  const handleSubmitInlineComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest || !inlineTarget) return;
    const body = inlineCommentText.trim();
    if (!body) return;
    const now = formatNowTimestamp();

    updateStoredTask(task.id, (prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === activeRequest.id
          ? {
              ...req,
              reviews: [
                ...req.reviews,
                {
                  id: `rev-${Date.now()}`,
                  reviewer: "Alex Developer",
                  username: "alexdev",
                  decision: "commented",
                  comment: body,
                  filePath: inlineTarget.filePath,
                  lineNumber: inlineTarget.lineNumber,
                  timestamp: now,
                },
              ],
            }
          : req
      ),
      activities: [
        makeActivity(
          "commented",
          `commented on #${activeRequest.number} (${inlineTarget.filePath}:${inlineTarget.lineNumber})`
        ),
        ...prev.activities,
      ],
    }));

    setInlineCommentText("");
    setInlineTarget(null);
  };

  const handleReviewDecision = (
    decision: "approved" | "changes_requested" | "rejected" | "commented"
  ) => {
    if (!activeRequest) return;
    const trimmed = reviewComment.trim();

    if (
      (decision === "changes_requested" ||
        decision === "rejected" ||
        decision === "commented") &&
      !trimmed
    ) {
      setReviewFeedbackNotice(
        "Add a review note explaining what should be changed or why."
      );
      return;
    }

    setReviewFeedbackNotice(null);
    const now = formatNowTimestamp();

    const defaultNote =
      decision === "approved"
        ? "Approved and merged into target branch."
        : trimmed;

    const nextReqStatus: ContributionStatus =
      decision === "approved"
        ? "approved"
        : decision === "changes_requested"
        ? "changes_requested"
        : decision === "rejected"
        ? "rejected"
        : activeRequest.status;

    const activityType: TaskActivity["type"] =
      decision === "approved"
        ? "pr_approved"
        : decision === "changes_requested"
        ? "pr_changes_requested"
        : decision === "rejected"
        ? "pr_rejected"
        : "commented";

    const activityDetail =
      decision === "approved"
        ? `approved and merged request #${activeRequest.number}`
        : decision === "changes_requested"
        ? `requested changes on request #${activeRequest.number}`
        : decision === "rejected"
        ? `rejected request #${activeRequest.number}`
        : `reviewed request #${activeRequest.number}`;

    updateStoredTask(task.id, (prev) => {
      const shouldComplete = decision === "approved" && completeOnApprove;
      const nextActivities: TaskActivity[] = [
        makeActivity(activityType, activityDetail),
        ...prev.activities,
      ];
      if (shouldComplete && prev.status !== "completed") {
        nextActivities.unshift(
          makeActivity("completed", "marked task completed after PR approval")
        );
      }

      return {
        ...prev,
        status: shouldComplete ? "completed" : prev.status,
        completedAt: shouldComplete ? now : prev.completedAt,
        assignee:
          decision === "approved"
            ? activeRequest.author.name
            : prev.assignee,
        assigneeUsername:
          decision === "approved"
            ? activeRequest.author.username
            : prev.assigneeUsername,
        requests: prev.requests.map((req) =>
          req.id === activeRequest.id
            ? {
                ...req,
                status: nextReqStatus,
                reviews: [
                  ...req.reviews,
                  {
                    id: `rev-${Date.now()}`,
                    reviewer: "Alex Developer",
                    username: "alexdev",
                    decision,
                    comment: trimmed || defaultNote,
                    timestamp: now,
                  },
                ],
              }
            : req
        ),
        activities: nextActivities,
      };
    });

    setReviewComment("");
  };

  const handleCopyLink = async () => {
    try {
      const url =
        typeof window !== "undefined"
          ? window.location.href
          : `https://gitflow.dev/tasks/${task.id}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const statusInfo = STATUS_META[task.status];
  const priorityInfo = PRIORITY_META[task.priority];

  const getActivityCopy = (activity: TaskActivity) => {
    if (activity.detail) return activity.detail;
    switch (activity.type) {
      case "created":
        return "published this task";
      case "claimed":
        return "claimed this task";
      case "released":
        return "released this task";
      case "completed":
        return "marked this task as completed";
      case "commented":
        return "commented on this task";
      case "pr_submitted":
        return "submitted a contribution request";
      case "pr_approved":
        return "approved a contribution request";
      case "pr_changes_requested":
        return "requested changes on a contribution request";
      case "pr_rejected":
        return "rejected a contribution request";
      default:
        return "updated this task";
    }
  };

  const getActivityIcon = (
    type: TaskActivity["type"]
  ):
    | "plus"
    | "person"
    | "x"
    | "check"
    | "comment"
    | "gitCommit"
    | "gitPullRequest"
    | "pencil" => {
    switch (type) {
      case "created":
        return "plus";
      case "claimed":
        return "person";
      case "released":
      case "pr_rejected":
        return "x";
      case "completed":
      case "pr_approved":
        return "check";
      case "commented":
        return "comment";
      case "pr_submitted":
        return "gitPullRequest";
      case "pr_changes_requested":
        return "pencil";
      default:
        return "gitCommit";
    }
  };

  const visibleFiles = useMemo(() => {
    if (!activeRequest) return [];
    if (selectedFilePath === "all") return activeRequest.files;
    return activeRequest.files.filter((file) => file.path === selectedFilePath);
  }, [activeRequest, selectedFilePath]);

  const handleSubmitContributionRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prForm.title.trim() || !prForm.summary.trim()) return;

    const codeLines = prForm.codeSnippet
      .split("\n")
      .map((line, index) => ({
        type: "add" as const,
        newLine: index + 1,
        content: line,
      }));

    const nextNumber =
      Math.max(100, ...task.requests.map((r) => r.number)) + 1;
    const sha = Math.random().toString(16).slice(2, 9);

    const createdRequest: ContributionRequest = {
      id: `pr-${Date.now()}`,
      number: nextNumber,
      title: prForm.title.trim(),
      summary: prForm.summary.trim(),
      branch: prForm.branch.trim() || "feat/task-solution",
      targetBranch: "main",
      commitSha: sha,
      submittedAt: "Just now",
      status: "pending",
      author: {
        name: CURRENT_USER.name,
        username: CURRENT_USER.username,
        avatar: CURRENT_USER.avatar,
        role: "Contributor",
      },
      checks: [
        { name: "TypeScript check", status: "passed", duration: "7s" },
        { name: "Unit tests", status: "passed", duration: "12s" },
      ],
      commits: [
        {
          sha,
          message: prForm.title.trim(),
          author: CURRENT_USER.username,
          timestamp: "Just now",
        },
      ],
      files: [
        {
          path: prForm.filePath.trim() || "src/index.ts",
          status: "modified",
          additions: codeLines.length,
          deletions: 0,
          hunks: [
            {
              header: `@@ -0,0 +1,${codeLines.length} @@`,
              lines: codeLines,
            },
          ],
        },
      ],
      reviews: [],
    };

    updateStoredTask(task.id, (prev) => ({
      ...prev,
      requests: [createdRequest, ...prev.requests],
      activities: [
        makeActivity(
          "pr_submitted",
          `submitted request #${nextNumber} (${createdRequest.branch})`
        ),
        ...prev.activities,
      ],
    }));

    setSelectedRequestId(createdRequest.id);
    setActiveTab("requests");
    setShowSubmitModal(false);
    setPrForm({
      title: "",
      branch: "feat/task-solution",
      filePath: "src/index.ts",
      summary: "",
      codeSnippet: "export function resolveTask() {\n  return true;\n}",
    });
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1280px] mx-auto px-4 py-6">
        {/* Top Breadcrumb */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <Link
              href="/tasks"
              className="inline-flex items-center gap-2 text-fg-muted hover:text-accent transition-colors"
            >
              <Octicon name="arrowLeft" className="h-4 w-4" />
              Back to Tasks
            </Link>
            <span aria-hidden="true" className="text-fg-subtle">
              /
            </span>
            <span className="tabular-nums text-fg">Task #{task.id}</span>
          </div>

          <span className="text-xs text-fg-muted hidden sm:inline">
            {isOwner ? (
              <>
                Managed by{" "}
                <span className="text-fg font-medium">
                  You (@{CURRENT_USER.username})
                </span>
              </>
            ) : (
              <>
                Published by{" "}
                <Link
                  href={`/profile?developer=${task.createdBy.username}&from=${encodeURIComponent(taskBackPath)}`}
                  className="text-fg font-medium hover:text-accent transition-colors"
                >
                  @{task.createdBy.username}
                </Link>
              </>
            )}
          </span>
        </div>

        {/* Task Header Card */}
        <section className="bg-panel rounded-none border border-border-muted p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* Unboxed Metadata Row */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-semibold",
                    statusInfo.colorClass
                  )}
                >
                  <Octicon name={statusInfo.icon} className="h-3.5 w-3.5" />
                  {statusInfo.label}
                </span>
                <span aria-hidden="true" className="text-fg-subtle">
                  ·
                </span>
                <span className={cn("font-medium", priorityInfo.colorClass)}>
                  {priorityInfo.label}
                </span>
                <span aria-hidden="true" className="text-fg-subtle">
                  ·
                </span>
                <Link
                  href={`/projects/${task.projectId}`}
                  className="inline-flex items-center gap-1 text-fg-muted hover:text-accent transition-colors font-medium"
                >
                  <Octicon name="repo" className="h-3.5 w-3.5" />
                  {task.repository}
                </Link>
                <span aria-hidden="true" className="text-fg-subtle">
                  ·
                </span>
                <span className="text-fg-muted tabular-nums">
                  Published {task.createdAt}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-fg tracking-tight mt-2 [text-wrap:balance]">
                {task.title}
              </h1>
              <p className="text-sm text-fg-muted mt-1.5">{task.summary}</p>
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isOwner ? (
                <>
                  {task.status === "available" && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleStatusChange("in_progress")}
                      className="h-9 px-3.5 text-sm font-medium whitespace-nowrap shrink-0"
                    >
                      <Octicon name="issueOpened" className="h-4 w-4 mr-1.5" />
                      Move to In Progress
                    </Button>
                  )}

                  {task.status !== "completed" ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => handleStatusChange("completed")}
                      className="h-9 px-4 text-sm font-medium whitespace-nowrap shrink-0"
                    >
                      <Octicon name="check" className="h-4 w-4 mr-1.5" />
                      Mark as Completed
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleStatusChange("in_progress")}
                      className="h-9 px-4 text-sm font-medium whitespace-nowrap shrink-0"
                    >
                      <Octicon name="circle" className="h-4 w-4 mr-1.5" />
                      Reopen Task
                    </Button>
                  )}
                </>
              ) : (
                task.status !== "completed" && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setShowSubmitModal(true)}
                    className="h-9 px-4 text-sm font-medium whitespace-nowrap shrink-0"
                  >
                    <Octicon name="gitPullRequest" className="h-4 w-4 mr-1.5" />
                    Submit Request
                  </Button>
                )
              )}

              <Button
                type="button"
                variant="secondary"
                onClick={handleCopyLink}
                className="h-9 px-3.5 text-sm font-medium whitespace-nowrap shrink-0"
              >
                <Octicon
                  name={copiedLink ? "check" : "share"}
                  className="h-4 w-4 mr-1.5"
                />
                {copiedLink ? "Copied" : "Share"}
              </Button>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="mt-5 pt-4 border-t border-border-muted grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-fg-muted">Pending Review</p>
              <p className="text-lg font-bold text-fg tabular-nums mt-0.5">
                {pendingRequestsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Approved PRs</p>
              <p className="text-lg font-bold text-success-fg tabular-nums mt-0.5">
                {approvedRequestsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Checklist</p>
              <p className="text-lg font-bold text-fg tabular-nums mt-0.5">
                {completedSubtasks}/{task.subtasks.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Target Date</p>
              <p className="text-lg font-bold text-fg tabular-nums mt-0.5">
                {task.dueDate}
              </p>
            </div>
          </div>
        </section>

        {/* Two-Column Content */}
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left Main Column */}
          <div className="space-y-6 min-w-0">
            {/* Description & Acceptance Checklist */}
            <section className="bg-panel rounded-none border border-border-muted overflow-hidden">
              <div className="p-6">
                <h2 className="text-base font-semibold text-fg mb-2.5">
                  Description & Scope
                </h2>
                <p className="text-sm text-fg-muted leading-relaxed whitespace-pre-line">
                  {task.description}
                </p>
              </div>

              <div className="border-t border-border-muted p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Octicon
                      name="checklist"
                      className="h-4 w-4 text-fg-muted"
                    />
                    <h2 className="text-base font-semibold text-fg">
                      Acceptance Checklist
                    </h2>
                  </div>
                  <span className="text-xs text-fg-muted tabular-nums">
                    {completedSubtasks} of {task.subtasks.length} completed (
                    {completionPercent}%)
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-none bg-canvas-inset overflow-hidden mb-4">
                  <div
                    className="h-full bg-accent-emphasis transition-all duration-200"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>

                {task.subtasks.length === 0 ? (
                  <p className="text-sm text-fg-muted py-2">
                    No acceptance checklist items added yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-border-muted border border-border-muted rounded-none bg-canvas-inset/40">
                    {task.subtasks.map((subtask) => (
                      <li key={subtask.id}>
                        <label className="flex items-start gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-panel-hover/40 transition-colors">
                          <input
                            type="checkbox"
                            checked={subtask.completed}
                            onChange={() => handleToggleSubtask(subtask.id)}
                            className="mt-0.5 h-4 w-4 rounded-none border-border-muted accent-accent cursor-pointer shrink-0"
                          />
                          <span
                            className={cn(
                              "text-sm leading-snug",
                              subtask.completed
                                ? "line-through text-fg-subtle"
                                : "text-fg"
                            )}
                          >
                            {subtask.label}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}

                <form
                  onSubmit={handleAddSubtask}
                  className="mt-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newSubtaskLabel}
                    onChange={(e) => setNewSubtaskLabel(e.target.value)}
                    placeholder="Add acceptance criterion..."
                    className="flex-1 min-w-0 rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={!newSubtaskLabel.trim()}
                    className="h-9 px-3.5 whitespace-nowrap shrink-0"
                  >
                    <Octicon name="plus" className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                </form>
              </div>
            </section>

            {/* Owner Review & Collaboration Tabs */}
            <section>
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {[
                  {
                    id: "requests" as const,
                    label: "Contribution Requests",
                    count: task.requests.length,
                  },
                  {
                    id: "discussion" as const,
                    label: "Discussion",
                    count: task.comments.length,
                  },
                  {
                    id: "activity" as const,
                    label: "Activity",
                    count: task.activities.length,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 flex items-center gap-2",
                      activeTab === tab.id
                        ? "text-accent border-accent"
                        : "text-fg-muted border-transparent hover:text-fg hover:border-border"
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className="text-xs tabular-nums text-fg-subtle">
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === "requests" && (
                  <div className="space-y-4">
                    {/* Requests Toolbar */}
                    <div className="bg-panel rounded-none border border-border-muted p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 min-w-0">
                        <svg
                          viewBox="0 0 16 16"
                          width="15"
                          height="15"
                          fill="currentColor"
                          aria-hidden="true"
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle pointer-events-none"
                        >
                          <path d="M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z" />
                        </svg>
                        <input
                          type="search"
                          value={requestQuery}
                          onChange={(e) => setRequestQuery(e.target.value)}
                          placeholder="Search requests by PR, contributor, branch, or file..."
                          className="w-full rounded-none border border-border-muted bg-canvas-inset pl-9 pr-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            { id: "all", label: "All" },
                            { id: "pending", label: "Pending" },
                            { id: "changes_requested", label: "Changes" },
                            { id: "approved", label: "Approved" },
                            { id: "rejected", label: "Rejected" },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setRequestFilter(item.id)}
                            className={cn(
                              "px-3 py-1.5 text-xs font-medium rounded-none transition-colors cursor-pointer whitespace-nowrap shrink-0",
                              requestFilter === item.id
                                ? "bg-accent-emphasis text-white"
                                : "text-fg-muted bg-canvas-inset border border-border-muted hover:text-fg hover:bg-panel-hover"
                            )}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {task.requests.length === 0 ? (
                      <div className="bg-panel rounded-none border border-border-muted p-10 text-center">
                        <Octicon
                          name="gitPullRequest"
                          className="h-8 w-8 text-fg-subtle mx-auto mb-2.5"
                        />
                        <p className="text-sm font-medium text-fg">
                          No contribution requests submitted yet
                        </p>
                        <p className="text-xs text-fg-muted mt-1 max-w-md mx-auto">
                          When developers submit pull requests against{" "}
                          <span className="text-fg font-medium">
                            {task.repository}
                          </span>{" "}
                          for this task, you can inspect diffs, leave line comments,
                          and approve merges here.
                        </p>
                      </div>
                    ) : filteredRequests.length === 0 ? (
                      <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
                        <p className="text-sm font-medium text-fg">
                          No requests match your filter
                        </p>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="mt-3"
                          onClick={() => {
                            setRequestFilter("all");
                            setRequestQuery("");
                          }}
                        >
                          Reset filter
                        </Button>
                      </div>
                    ) : (
                      <>
                        {/* Submitted Requests Selector List */}
                        <div
                          className={cn(
                            "bg-panel rounded-none border border-border-muted divide-y divide-border-muted",
                            filteredRequests.length > 5 &&
                              "max-h-[372px] overflow-y-auto primer-scrollbar"
                          )}
                        >
                          {filteredRequests.map((req) => {
                            const reqMeta = REQUEST_STATUS_META[req.status];
                            const isSelected = activeRequest?.id === req.id;
                            const totalAdditions = req.files.reduce(
                              (sum, f) => sum + f.additions,
                              0
                            );
                            const totalDeletions = req.files.reduce(
                              (sum, f) => sum + f.deletions,
                              0
                            );
                            const passedChecks = req.checks.filter(
                              (c) => c.status === "passed"
                            ).length;

                            return (
                              <button
                                key={req.id}
                                type="button"
                                onClick={() => {
                                  setSelectedRequestId(req.id);
                                  setSelectedFilePath("all");
                                  setInlineTarget(null);
                                  setReviewFeedbackNotice(null);
                                }}
                                className={cn(
                                  "w-full text-left p-4 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                                  isSelected
                                    ? "bg-accent-subtle/40"
                                    : "hover:bg-panel-hover/40"
                                )}
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <Octicon
                                    name={reqMeta.icon}
                                    className={cn(
                                      "h-4 w-4 mt-1 shrink-0",
                                      reqMeta.colorClass
                                    )}
                                  />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      <span className="text-xs font-mono tabular-nums text-fg-subtle">
                                        #{req.number}
                                      </span>
                                      <span className="text-sm font-semibold text-fg truncate">
                                        {req.title}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-fg-muted mt-1">
                                      <span className="text-fg font-medium">
                                        @{req.author.username}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono text-[11px]">
                                        {req.branch} → {req.targetBranch}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">
                                        {req.submittedAt}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-xs shrink-0 sm:pl-4">
                                  <span className="font-mono tabular-nums">
                                    <span className="text-success-fg">
                                      +{totalAdditions}
                                    </span>{" "}
                                    <span className="text-danger-fg">
                                      -{totalDeletions}
                                    </span>
                                  </span>
                                  <span className="text-fg-muted tabular-nums">
                                    {req.files.length} file
                                    {req.files.length !== 1 ? "s" : ""}
                                  </span>
                                  <span className="text-fg-muted tabular-nums">
                                    {passedChecks}/{req.checks.length} checks
                                  </span>
                                  <span
                                    className={cn(
                                      "font-semibold whitespace-nowrap",
                                      reqMeta.colorClass
                                    )}
                                  >
                                    {reqMeta.label}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Active Request Code Review Inspector */}
                        {activeRequest && (
                          <div className="bg-panel rounded-none border border-border-muted overflow-hidden">
                            {/* Inspector Header */}
                            <div className="p-5 border-b border-border-muted">
                              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1.5 font-semibold",
                                        REQUEST_STATUS_META[activeRequest.status]
                                          .colorClass
                                      )}
                                    >
                                      <Octicon
                                        name={
                                          REQUEST_STATUS_META[activeRequest.status]
                                            .icon
                                        }
                                        className="h-3.5 w-3.5"
                                      />
                                      {
                                        REQUEST_STATUS_META[activeRequest.status]
                                          .label
                                      }
                                    </span>
                                    <span aria-hidden="true" className="text-fg-subtle">
                                      ·
                                    </span>
                                    <span className="font-mono tabular-nums text-fg-muted">
                                      #{activeRequest.number} ·{" "}
                                      {activeRequest.commitSha}
                                    </span>
                                    <span aria-hidden="true" className="text-fg-subtle">
                                      ·
                                    </span>
                                    <span className="font-mono text-fg-muted">
                                      {activeRequest.branch} →{" "}
                                      {activeRequest.targetBranch}
                                    </span>
                                  </div>

                                  <h3 className="text-base sm:text-lg font-semibold text-fg mt-1.5">
                                    {activeRequest.title}
                                  </h3>
                                  <p className="text-sm text-fg-muted mt-1.5 leading-relaxed">
                                    {activeRequest.summary}
                                  </p>
                                </div>

                                <Link
                                  href={`/profile?developer=${activeRequest.author.username}&from=${encodeURIComponent(taskBackPath)}`}
                                  className="flex items-center gap-2.5 p-2.5 rounded-none border border-border-muted bg-canvas-inset hover:border-accent/50 transition-colors shrink-0"
                                >
                                  <div className="h-9 w-9 rounded-full overflow-hidden border border-border-muted bg-panel flex items-center justify-center shrink-0">
                                    {activeRequest.author.avatar ? (
                                      <img
                                        src={activeRequest.author.avatar}
                                        alt={activeRequest.author.name}
                                        referrerPolicy="no-referrer"
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-xs font-bold text-fg">
                                        {activeRequest.author.name
                                          .charAt(0)
                                          .toUpperCase()}
                                      </span>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-fg truncate">
                                      {activeRequest.author.name}
                                    </p>
                                    <p className="text-[11px] text-fg-muted truncate">
                                      @{activeRequest.author.username} ·{" "}
                                      {activeRequest.author.role}
                                    </p>
                                  </div>
                                </Link>
                              </div>

                              {/* Automated Checks Strip */}
                              <div className="mt-4 pt-3 border-t border-border-muted flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                                <span className="text-fg-muted font-medium">
                                  Verification checks:
                                </span>
                                {activeRequest.checks.map((check) => (
                                  <span
                                    key={check.name}
                                    className={cn(
                                      "inline-flex items-center gap-1.5 tabular-nums",
                                      check.status === "passed"
                                        ? "text-success-fg"
                                        : check.status === "warning"
                                        ? "text-attention"
                                        : "text-danger-fg"
                                    )}
                                  >
                                    <Octicon
                                      name={
                                        check.status === "passed"
                                          ? "check"
                                          : check.status === "warning"
                                          ? "issueOpened"
                                          : "x"
                                      }
                                      className="h-3.5 w-3.5"
                                    />
                                    <span>{check.name}</span>
                                    <span className="text-fg-subtle">
                                      ({check.duration})
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Inspector Sub-Tabs */}
                            <div className="px-5 flex flex-wrap items-center justify-between gap-3 border-b border-border-muted bg-canvas-inset/40">
                              <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden">
                                {[
                                  {
                                    id: "files" as const,
                                    label: "Changed Files",
                                    count: activeRequest.files.length,
                                  },
                                  {
                                    id: "commits" as const,
                                    label: "Commits",
                                    count: activeRequest.commits.length,
                                  },
                                  {
                                    id: "reviews" as const,
                                    label: "Review History",
                                    count: activeRequest.reviews.length,
                                  },
                                ].map((sub) => (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() => setInspectorTab(sub.id)}
                                    className={cn(
                                      "px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 flex items-center gap-1.5",
                                      inspectorTab === sub.id
                                        ? "text-accent border-accent"
                                        : "text-fg-muted border-transparent hover:text-fg"
                                    )}
                                  >
                                    <span>{sub.label}</span>
                                    <span className="tabular-nums text-fg-subtle">
                                      {sub.count}
                                    </span>
                                  </button>
                                ))}
                              </div>

                              {inspectorTab === "files" && (
                                <div className="flex items-center gap-1 py-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setDiffMode("unified")}
                                    className={cn(
                                      "px-2.5 py-1 text-xs font-medium rounded-none transition-colors cursor-pointer whitespace-nowrap",
                                      diffMode === "unified"
                                        ? "bg-accent-emphasis text-white"
                                        : "text-fg-muted hover:text-fg"
                                    )}
                                  >
                                    Unified
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDiffMode("split")}
                                    className={cn(
                                      "px-2.5 py-1 text-xs font-medium rounded-none transition-colors cursor-pointer whitespace-nowrap",
                                      diffMode === "split"
                                        ? "bg-accent-emphasis text-white"
                                        : "text-fg-muted hover:text-fg"
                                    )}
                                  >
                                    Split
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Sub-tab Content */}
                            <div className="p-5 space-y-4">
                              {inspectorTab === "files" && (
                                <>
                                  {/* File Selector Pills */}
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedFilePath("all")}
                                      className={cn(
                                        "px-2.5 py-1 text-xs font-medium rounded-none transition-colors cursor-pointer whitespace-nowrap",
                                        selectedFilePath === "all"
                                          ? "bg-accent-emphasis text-white"
                                          : "bg-canvas-inset border border-border-muted text-fg-muted hover:text-fg"
                                      )}
                                    >
                                      All files ({activeRequest.files.length})
                                    </button>
                                    {activeRequest.files.map((file) => (
                                      <button
                                        key={file.path}
                                        type="button"
                                        onClick={() => setSelectedFilePath(file.path)}
                                        className={cn(
                                          "px-2.5 py-1 text-xs font-mono rounded-none transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5",
                                          selectedFilePath === file.path
                                            ? "bg-accent-emphasis text-white"
                                            : "bg-canvas-inset border border-border-muted text-fg-muted hover:text-fg"
                                        )}
                                      >
                                        <span>{file.path}</span>
                                        <span className="tabular-nums opacity-85">
                                          +{file.additions} -{file.deletions}
                                        </span>
                                      </button>
                                    ))}
                                  </div>

                                  {/* Diff Viewer */}
                                  <div className="space-y-4">
                                    {visibleFiles.map((file) => {
                                      const isCollapsed = Boolean(
                                        collapsedFiles[file.path]
                                      );

                                      return (
                                        <div
                                          key={file.path}
                                          className="rounded-none border border-border-muted overflow-hidden bg-canvas-inset"
                                        >
                                          {/* File Header */}
                                          <div className="px-3.5 py-2.5 bg-panel-hover/40 border-b border-border-muted flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setCollapsedFiles((prev) => ({
                                                    ...prev,
                                                    [file.path]: !prev[file.path],
                                                  }))
                                                }
                                                className="text-xs text-fg-muted hover:text-fg cursor-pointer px-1"
                                                aria-label={
                                                  isCollapsed
                                                    ? `Expand ${file.path}`
                                                    : `Collapse ${file.path}`
                                                }
                                              >
                                                {isCollapsed ? "▸" : "▾"}
                                              </button>
                                              <span className="font-mono text-xs font-medium text-fg truncate">
                                                {file.path}
                                              </span>
                                              <span className="text-[11px] text-fg-subtle">
                                                ({file.status})
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                                              <span className="text-success-fg">
                                                +{file.additions}
                                              </span>
                                              <span className="text-danger-fg">
                                                -{file.deletions}
                                              </span>
                                            </div>
                                          </div>

                                          {!isCollapsed && (
                                            <div className="overflow-x-auto">
                                              {file.hunks.map((hunk, hunkIdx) => (
                                                <div key={hunkIdx}>
                                                  <div className="px-3.5 py-1 bg-accent-subtle/20 border-b border-border-muted font-mono text-[11px] text-fg-muted">
                                                    {hunk.header}
                                                  </div>

                                                  {diffMode === "unified" ? (
                                                    <div className="font-mono text-xs leading-5">
                                                      {hunk.lines.map(
                                                        (line, lineIdx) => {
                                                          const lineNumber =
                                                            line.newLine ??
                                                            line.oldLine ??
                                                            lineIdx + 1;
                                                          const lineReviews =
                                                            activeRequest.reviews.filter(
                                                              (rev) =>
                                                                rev.filePath ===
                                                                  file.path &&
                                                                rev.lineNumber ===
                                                                  lineNumber
                                                            );
                                                          const isCommentingHere =
                                                            inlineTarget?.filePath ===
                                                              file.path &&
                                                            inlineTarget?.lineNumber ===
                                                              lineNumber;

                                                          return (
                                                            <div key={lineIdx}>
                                                              <div
                                                                className={cn(
                                                                  "group/line flex items-stretch border-b border-border-muted/40 last:border-b-0",
                                                                  line.type === "add"
                                                                    ? "bg-success-emphasis/10"
                                                                    : line.type ===
                                                                      "del"
                                                                    ? "bg-danger-emphasis/10"
                                                                    : "hover:bg-panel-hover/30"
                                                                )}
                                                              >
                                                                <span className="w-10 shrink-0 select-none text-right pr-2 py-0.5 text-fg-subtle tabular-nums border-r border-border-muted/40">
                                                                  {line.oldLine ??
                                                                    ""}
                                                                </span>
                                                                <span className="w-10 shrink-0 select-none text-right pr-2 py-0.5 text-fg-subtle tabular-nums border-r border-border-muted/40">
                                                                  {line.newLine ??
                                                                    ""}
                                                                </span>
                                                                <span
                                                                  className={cn(
                                                                    "w-6 shrink-0 select-none text-center py-0.5",
                                                                    line.type ===
                                                                      "add"
                                                                      ? "text-success-fg"
                                                                      : line.type ===
                                                                        "del"
                                                                      ? "text-danger-fg"
                                                                      : "text-fg-subtle"
                                                                  )}
                                                                >
                                                                  {line.type ===
                                                                  "add"
                                                                    ? "+"
                                                                    : line.type ===
                                                                      "del"
                                                                    ? "-"
                                                                    : " "}
                                                                </span>
                                                                <pre className="flex-1 py-0.5 pr-2 whitespace-pre text-fg">
                                                                  {line.content}
                                                                </pre>
                                                                <button
                                                                  type="button"
                                                                  onClick={() => {
                                                                    setInlineTarget(
                                                                      {
                                                                        filePath:
                                                                          file.path,
                                                                        lineNumber,
                                                                      }
                                                                    );
                                                                    setInlineCommentText(
                                                                      ""
                                                                    );
                                                                  }}
                                                                  className="opacity-0 group-hover/line:opacity-100 focus:opacity-100 px-2 text-accent hover:bg-accent-subtle cursor-pointer transition-opacity shrink-0"
                                                                  title={`Add review comment on line ${lineNumber}`}
                                                                >
                                                                  +
                                                                </button>
                                                              </div>

                                                              {lineReviews.map(
                                                                (rev) => (
                                                                  <div
                                                                    key={rev.id}
                                                                    className="px-4 py-2.5 bg-panel border-y border-border-muted font-sans text-xs"
                                                                  >
                                                                    <div className="flex items-center gap-2">
                                                                      <span className="font-semibold text-fg">
                                                                        {
                                                                          rev.reviewer
                                                                        }
                                                                      </span>
                                                                      <span className="text-fg-subtle">
                                                                        @{rev.username} · line{" "}
                                                                        {
                                                                          rev.lineNumber
                                                                        }{" "}
                                                                        ·{" "}
                                                                        {
                                                                          rev.timestamp
                                                                        }
                                                                      </span>
                                                                    </div>
                                                                    <p className="text-fg-muted mt-1">
                                                                      {
                                                                        rev.comment
                                                                      }
                                                                    </p>
                                                                  </div>
                                                                )
                                                              )}

                                                              {isCommentingHere && (
                                                                <form
                                                                  onSubmit={
                                                                    handleSubmitInlineComment
                                                                  }
                                                                  className="p-3 bg-panel border-y border-accent/40 font-sans space-y-2"
                                                                >
                                                                  <p className="text-xs font-medium text-fg">
                                                                    Review note on{" "}
                                                                    <span className="font-mono text-accent">
                                                                      {
                                                                        file.path
                                                                      }
                                                                      :
                                                                      {
                                                                        lineNumber
                                                                      }
                                                                    </span>
                                                                  </p>
                                                                  <textarea
                                                                    rows={2}
                                                                    value={
                                                                      inlineCommentText
                                                                    }
                                                                    onChange={(
                                                                      e
                                                                    ) =>
                                                                      setInlineCommentText(
                                                                        e.target
                                                                          .value
                                                                      )
                                                                    }
                                                                    placeholder="Write feedback for this line..."
                                                                    className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-xs text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                                                                  />
                                                                  <div className="flex justify-end gap-2">
                                                                    <Button
                                                                      type="button"
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() =>
                                                                        setInlineTarget(
                                                                          null
                                                                        )
                                                                      }
                                                                    >
                                                                      Cancel
                                                                    </Button>
                                                                    <Button
                                                                      type="submit"
                                                                      variant="primary"
                                                                      size="sm"
                                                                      disabled={
                                                                        !inlineCommentText.trim()
                                                                      }
                                                                    >
                                                                      Save note
                                                                    </Button>
                                                                  </div>
                                                                </form>
                                                              )}
                                                            </div>
                                                          );
                                                        }
                                                      )}
                                                    </div>
                                                  ) : (
                                                    <div className="font-mono text-xs leading-5 divide-y divide-border-muted/40">
                                                      {buildSplitPairs(
                                                        hunk.lines
                                                      ).map((pair, pairIdx) => (
                                                        <div
                                                          key={pairIdx}
                                                          className="grid grid-cols-2 divide-x divide-border-muted"
                                                        >
                                                          <div
                                                            className={cn(
                                                              "flex items-stretch min-w-0",
                                                              pair.left?.type ===
                                                                "del" &&
                                                                "bg-danger-emphasis/10"
                                                            )}
                                                          >
                                                            <span className="w-10 shrink-0 select-none text-right pr-2 py-0.5 text-fg-subtle tabular-nums border-r border-border-muted/40">
                                                              {pair.left
                                                                ?.oldLine ?? ""}
                                                            </span>
                                                            <pre className="flex-1 py-0.5 px-2 whitespace-pre overflow-x-auto text-fg">
                                                              {pair.left
                                                                ?.content ?? ""}
                                                            </pre>
                                                          </div>
                                                          <div
                                                            className={cn(
                                                              "flex items-stretch min-w-0",
                                                              pair.right?.type ===
                                                                "add" &&
                                                                "bg-success-emphasis/10"
                                                            )}
                                                          >
                                                            <span className="w-10 shrink-0 select-none text-right pr-2 py-0.5 text-fg-subtle tabular-nums border-r border-border-muted/40">
                                                              {pair.right
                                                                ?.newLine ?? ""}
                                                            </span>
                                                            <pre className="flex-1 py-0.5 px-2 whitespace-pre overflow-x-auto text-fg">
                                                              {pair.right
                                                                ?.content ?? ""}
                                                            </pre>
                                                          </div>
                                                        </div>
                                                      ))}
                                                    </div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </>
                              )}

                              {inspectorTab === "commits" && (
                                <div className="rounded-none border border-border-muted bg-canvas-inset divide-y divide-border-muted">
                                  {activeRequest.commits.map((commit) => (
                                    <div
                                      key={commit.sha}
                                      className="p-3.5 flex flex-wrap items-center justify-between gap-2"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <Octicon
                                          name="gitCommit"
                                          className="h-4 w-4 text-fg-muted shrink-0"
                                        />
                                        <span className="text-sm text-fg font-medium truncate">
                                          {commit.message}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3 text-xs text-fg-muted shrink-0">
                                        <span>@{commit.author}</span>
                                        <span className="font-mono text-accent tabular-nums">
                                          {commit.sha}
                                        </span>
                                        <span className="tabular-nums">
                                          {commit.timestamp}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {inspectorTab === "reviews" && (
                                <div className="rounded-none border border-border-muted bg-canvas-inset divide-y divide-border-muted">
                                  {activeRequest.reviews.length === 0 ? (
                                    <div className="p-6 text-center text-xs text-fg-muted">
                                      No owner reviews recorded on this request yet.
                                    </div>
                                  ) : (
                                    activeRequest.reviews.map((rev) => (
                                      <div key={rev.id} className="p-4 space-y-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                          <div className="flex items-center gap-2">
                                            <span className="font-semibold text-fg">
                                              {rev.reviewer}
                                            </span>
                                            <span className="text-fg-subtle">
                                              @{rev.username}
                                            </span>
                                            <span
                                              className={cn(
                                                "font-semibold",
                                                rev.decision === "approved"
                                                  ? "text-success-fg"
                                                  : rev.decision ===
                                                    "changes_requested"
                                                  ? "text-attention"
                                                  : rev.decision === "rejected"
                                                  ? "text-danger-fg"
                                                  : "text-fg-muted"
                                              )}
                                            >
                                              ·{" "}
                                              {rev.decision === "approved"
                                                ? "Approved & Merged"
                                                : rev.decision ===
                                                  "changes_requested"
                                                ? "Requested Changes"
                                                : rev.decision === "rejected"
                                                ? "Rejected"
                                                : "Commented"}
                                            </span>
                                          </div>
                                          <span className="text-fg-subtle tabular-nums">
                                            {rev.timestamp}
                                          </span>
                                        </div>
                                        {rev.filePath && (
                                          <p className="font-mono text-[11px] text-accent">
                                            {rev.filePath}
                                            {rev.lineNumber
                                              ? `:${rev.lineNumber}`
                                              : ""}
                                          </p>
                                        )}
                                        <p className="text-sm text-fg-muted leading-relaxed">
                                          {rev.comment}
                                        </p>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Owner Review & Approval Panel */}
                            <div className="p-5 border-t border-border-muted bg-canvas-inset/60 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-semibold text-fg">
                                  {isOwner
                                    ? "Owner Review & Approval"
                                    : "Request Review Comment"}
                                </h4>
                                <span className="text-xs text-fg-muted">
                                  {isOwner
                                    ? `Reviewing #${activeRequest.number} by @${activeRequest.author.username}`
                                    : `Only @${task.createdBy.username} (task owner) can approve or merge`}
                                </span>
                              </div>

                              <textarea
                                rows={3}
                                value={reviewComment}
                                onChange={(e) => {
                                  setReviewComment(e.target.value);
                                  if (reviewFeedbackNotice) {
                                    setReviewFeedbackNotice(null);
                                  }
                                }}
                                placeholder={
                                  isOwner
                                    ? "Write review notes, requested adjustments, or approval summary..."
                                    : "Leave a code review comment on this submission..."
                                }
                                className="w-full rounded-none border border-border-muted bg-panel px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent resize-y"
                              />

                              {reviewFeedbackNotice && (
                                <p className="text-xs text-danger-fg font-medium">
                                  {reviewFeedbackNotice}
                                </p>
                              )}

                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                                {isOwner ? (
                                  <label className="inline-flex items-center gap-2 text-xs text-fg-muted cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={completeOnApprove}
                                      onChange={(e) =>
                                        setCompleteOnApprove(e.target.checked)
                                      }
                                      className="h-4 w-4 rounded-none border-border-muted accent-accent cursor-pointer"
                                    />
                                    <span>
                                      Mark task as Completed upon approval
                                    </span>
                                  </label>
                                ) : (
                                  <span className="text-xs text-fg-subtle">
                                    Feedback is visible to @{task.createdBy.username} and contributors.
                                  </span>
                                )}

                                <div className="flex flex-wrap items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() =>
                                      handleReviewDecision("commented")
                                    }
                                    className="whitespace-nowrap shrink-0"
                                  >
                                    Comment
                                  </Button>
                                  {isOwner && (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() =>
                                          handleReviewDecision("changes_requested")
                                        }
                                        className="whitespace-nowrap shrink-0 text-attention"
                                      >
                                        Request Changes
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() =>
                                          handleReviewDecision("rejected")
                                        }
                                        className="whitespace-nowrap shrink-0 text-danger-fg"
                                      >
                                        Reject
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() =>
                                          handleReviewDecision("approved")
                                        }
                                        disabled={
                                          activeRequest.status === "approved"
                                        }
                                        className="whitespace-nowrap shrink-0"
                                      >
                                        <Octicon
                                          name="check"
                                          className="h-3.5 w-3.5 mr-1"
                                        />
                                        {activeRequest.status === "approved"
                                          ? "Approved"
                                          : "Approve & Merge"}
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {activeTab === "discussion" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted">
                      {task.comments.length === 0 ? (
                        <div className="p-8 text-center">
                          <Octicon
                            name="comment"
                            className="h-7 w-7 text-fg-subtle mx-auto mb-2"
                          />
                          <p className="text-sm font-medium text-fg">
                            No comments yet
                          </p>
                          <p className="text-xs text-fg-muted mt-1">
                            Post clarification notes or implementation instructions
                            for contributors below.
                          </p>
                        </div>
                      ) : (
                        task.comments.map((comment) => (
                          <div key={comment.id} className="p-4 flex items-start gap-3">
                            <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden border border-border-muted bg-canvas-inset flex items-center justify-center">
                              {comment.avatar ? (
                                <img
                                  src={comment.avatar}
                                  alt={comment.author}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="text-xs font-semibold text-fg">
                                  {comment.author.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <span className="font-semibold text-fg text-sm">
                                  {comment.author}
                                </span>
                                <span className="text-fg-muted">
                                  @{comment.username}
                                </span>
                                <span aria-hidden="true" className="text-fg-subtle">
                                  ·
                                </span>
                                <span className="text-fg-subtle tabular-nums">
                                  {comment.timestamp}
                                </span>
                              </div>
                              <p className="text-sm text-fg-muted mt-1.5 leading-relaxed">
                                {comment.body}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handlePostComment}
                      className="bg-panel rounded-none border border-border-muted p-4 space-y-3"
                    >
                      <label
                        htmlFor="task-comment-input"
                        className="block text-sm font-semibold text-fg"
                      >
                        Leave a comment
                      </label>
                      <textarea
                        id="task-comment-input"
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write guidance or feedback on this task..."
                        className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent resize-y"
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          disabled={!newComment.trim()}
                          className="h-9 px-4 whitespace-nowrap shrink-0"
                        >
                          <Octicon name="send" className="h-3.5 w-3.5 mr-1.5" />
                          Post comment
                        </Button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted">
                    {task.activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3.5 p-4">
                        <div className="h-8 w-8 shrink-0 rounded-none bg-canvas-inset border border-border-muted flex items-center justify-center mt-0.5">
                          <Octicon
                            name={getActivityIcon(activity.type)}
                            className={cn(
                              "h-4 w-4",
                              activity.type === "completed" ||
                                activity.type === "pr_approved"
                                ? "text-success-fg"
                                : activity.type === "pr_submitted" ||
                                  activity.type === "claimed"
                                ? "text-accent"
                                : activity.type === "pr_changes_requested"
                                ? "text-attention"
                                : activity.type === "released" ||
                                  activity.type === "pr_rejected"
                                ? "text-danger-fg"
                                : "text-fg-muted"
                            )}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-fg">
                            <span className="font-semibold">@{activity.user}</span>{" "}
                            <span className="text-fg-muted">
                              {getActivityCopy(activity)}
                            </span>
                          </p>
                          <p className="text-xs text-fg-subtle mt-1 tabular-nums">
                            {activity.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-4">
            {/* Owner Controls & Details */}
            <div className="bg-panel rounded-none border border-border-muted p-4 space-y-3">
              <h2 className="text-sm font-semibold text-fg">Task Settings</h2>

              <dl className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">
                    <label htmlFor="task-status-select">Status</label>
                  </dt>
                  <dd>
                    {isOwner ? (
                      <select
                        id="task-status-select"
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(e.target.value as TaskStatus)
                        }
                        className="rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent cursor-pointer"
                      >
                        <option value="available">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    ) : (
                      <span className={cn("font-semibold", statusInfo.colorClass)}>
                        {statusInfo.label}
                      </span>
                    )}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">
                    <label htmlFor="task-priority-select">Priority</label>
                  </dt>
                  <dd>
                    {isOwner ? (
                      <select
                        id="task-priority-select"
                        value={task.priority}
                        onChange={(e) =>
                          handlePriorityChange(e.target.value as TaskPriority)
                        }
                        className="rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent cursor-pointer"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    ) : (
                      <span className={cn("font-medium", priorityInfo.colorClass)}>
                        {priorityInfo.label}
                      </span>
                    )}
                  </dd>
                </div>

                {isOwner && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-fg-muted">
                      <label htmlFor="task-repo-select">Repository</label>
                    </dt>
                    <dd className="max-w-[180px]">
                      <select
                        id="task-repo-select"
                        value={task.projectId}
                        onChange={(e) => handleRepositoryChange(e.target.value)}
                        className="w-full rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent cursor-pointer"
                      >
                        {WORKSPACE_REPOSITORIES.map((repo) => (
                          <option key={repo.id} value={repo.id}>
                            {repo.name}
                          </option>
                        ))}
                      </select>
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Repository</dt>
                  <dd className="truncate max-w-[175px]">
                    <Link
                      href={`/projects/${task.projectId}`}
                      className="text-accent hover:underline font-medium"
                    >
                      {task.repository} →
                    </Link>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Estimate</dt>
                  <dd className="text-fg font-medium tabular-nums">
                    {task.estimate}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Target date</dt>
                  <dd className="text-fg font-medium tabular-nums">
                    {task.dueDate}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Owner, Contributors & Labels */}
            <div className="bg-panel rounded-none border border-border-muted p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-fg mb-2.5">
                  Owner & Contributors
                </h2>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden border border-border-muted bg-canvas-inset flex items-center justify-center">
                    {task.createdBy.avatar ? (
                      <img
                        src={task.createdBy.avatar}
                        alt={task.createdBy.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-fg">
                        {task.createdBy.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-fg-subtle">
                      {isOwner ? "Task Owner (You)" : "Task Owner"}
                    </p>
                    <Link
                      href={
                        isOwner
                          ? "/profile"
                          : `/profile?developer=${task.createdBy.username}&from=${encodeURIComponent(taskBackPath)}`
                      }
                      className="text-sm font-medium text-fg hover:text-accent transition-colors truncate block"
                    >
                      {task.createdBy.name} · @{task.createdBy.username}
                    </Link>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-border-muted">
                  <p className="text-xs text-fg-muted mb-2">
                    Submitted Contributors
                  </p>

                  {task.requests.length === 0 ? (
                    <p className="text-xs text-fg-subtle">
                      No contributors have submitted requests yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {task.requests.map((req) => (
                        <div
                          key={req.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <Link
                            href={`/profile?developer=${req.author.username}&from=${encodeURIComponent(taskBackPath)}`}
                            className="flex items-center gap-2.5 min-w-0 group"
                          >
                            <div className="h-8 w-8 shrink-0 rounded-full overflow-hidden border border-border-muted bg-canvas-inset flex items-center justify-center">
                              {req.author.avatar ? (
                                <img
                                  src={req.author.avatar}
                                  alt={req.author.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="text-xs font-bold text-fg">
                                  {req.author.name.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-fg group-hover:text-accent truncate">
                                {req.author.name}
                              </p>
                              <p className="text-[11px] text-fg-subtle truncate">
                                #{req.number} ·{" "}
                                {REQUEST_STATUS_META[req.status].label}
                              </p>
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-border-muted">
                <h3 className="text-xs font-semibold text-fg mb-2">Labels</h3>
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.length === 0 ? (
                    <span className="text-xs text-fg-subtle">No labels</span>
                  ) : (
                    task.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-none bg-canvas-inset border border-border-muted px-2.5 py-1 text-xs text-fg-muted"
                      >
                        <Octicon name="tag" className="h-3 w-3 text-fg-subtle" />
                        {tag}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-panel rounded-none border border-border-muted p-4 space-y-3">
              <h2 className="text-sm font-semibold text-fg">Timeline</h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Octicon
                    name="calendar"
                    className="h-4 w-4 text-fg-subtle mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-fg-muted">Published</p>
                    <p className="text-fg font-medium tabular-nums">
                      {task.createdAt}
                    </p>
                  </div>
                </div>

                {task.claimedAt && (
                  <div className="flex items-start gap-2.5">
                    <Octicon
                      name="gitPullRequest"
                      className="h-4 w-4 text-accent mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="text-fg-muted">First Submission</p>
                      <p className="text-fg font-medium tabular-nums">
                        {task.claimedAt}
                      </p>
                    </div>
                  </div>
                )}

                {task.completedAt && (
                  <div className="flex items-start gap-2.5">
                    <Octicon
                      name="check"
                      className="h-4 w-4 text-success-fg mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="text-fg-muted">Completed</p>
                      <p className="text-fg font-medium tabular-nums">
                        {task.completedAt}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Other Tasks */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-fg">Other tasks</h2>
                <Link href="/tasks" className="text-xs text-accent hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {relatedTasks.map((other) => (
                  <Link
                    key={other.id}
                    href={`/tasks/${other.id}`}
                    className="block group"
                  >
                    <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                      {other.title}
                    </p>
                    <p className="text-xs text-fg-muted mt-0.5">
                      {STATUS_META[other.status].label} · {other.repository}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Contributor Submit Request Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSubmitContributionRequest}
            className="w-full max-w-xl rounded-none border border-border-muted bg-panel p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-fg">
                  Submit Contribution Request
                </h2>
                <p className="text-xs text-fg-muted mt-0.5">
                  Propose changes to {task.repository} for @{task.createdBy.username} to review
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1.5 rounded-none text-fg-muted hover:text-fg hover:bg-panel-hover cursor-pointer"
                aria-label="Close modal"
              >
                <Octicon name="x" size={16} />
              </button>
            </div>

            <div>
              <label
                htmlFor="pr-title"
                className="mb-1.5 block text-xs font-semibold text-fg-muted"
              >
                Request Title
              </label>
              <input
                id="pr-title"
                type="text"
                value={prForm.title}
                onChange={(e) => setPrForm({ ...prForm, title: e.target.value })}
                placeholder="e.g., feat(auth): implement password reset flow"
                required
                className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pr-branch"
                  className="mb-1.5 block text-xs font-semibold text-fg-muted"
                >
                  Source Branch
                </label>
                <input
                  id="pr-branch"
                  type="text"
                  value={prForm.branch}
                  onChange={(e) =>
                    setPrForm({ ...prForm, branch: e.target.value })
                  }
                  className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm font-mono text-fg outline-none focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="pr-file"
                  className="mb-1.5 block text-xs font-semibold text-fg-muted"
                >
                  Changed File Path
                </label>
                <input
                  id="pr-file"
                  type="text"
                  value={prForm.filePath}
                  onChange={(e) =>
                    setPrForm({ ...prForm, filePath: e.target.value })
                  }
                  className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm font-mono text-fg outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pr-summary"
                className="mb-1.5 block text-xs font-semibold text-fg-muted"
              >
                Summary of Changes
              </label>
              <textarea
                id="pr-summary"
                rows={3}
                value={prForm.summary}
                onChange={(e) =>
                  setPrForm({ ...prForm, summary: e.target.value })
                }
                placeholder="Explain how your changes solve the task..."
                required
                className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
              />
            </div>

            <div>
              <label
                htmlFor="pr-code"
                className="mb-1.5 block text-xs font-semibold text-fg-muted"
              >
                Code Diff / Snippet
              </label>
              <textarea
                id="pr-code"
                rows={4}
                value={prForm.codeSnippet}
                onChange={(e) =>
                  setPrForm({ ...prForm, codeSnippet: e.target.value })
                }
                className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-xs font-mono text-fg outline-none focus:border-accent"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowSubmitModal(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Octicon name="gitPullRequest" className="h-4 w-4 mr-1.5" />
                Submit Request
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const tasks = useTasksStore();
  const task = findTaskById(params?.id, tasks);

  return <TaskDetailContent key={task.id} task={task} allTasks={tasks} />;
}
