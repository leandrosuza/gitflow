"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import {
  CURRENT_USER,
  findTaskById,
  updateStoredTask,
  useTasksStore,
  WORKSPACE_REPOSITORIES,
  type ContributionRequest,
  type ContributionStatus,
  type TaskActivity,
  type TaskDetail,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";
import {
  formatNowTimestamp,
  getActivityCopy,
  getActivityIcon,
  PRIORITY_META,
  STATUS_META,
} from "@/components/tasks/task-meta";
import { TaskDiffInspector } from "@/components/tasks/task-diff-inspector";
import { TaskDetailSidebar } from "@/components/tasks/task-detail-sidebar";
import {
  SubmitRequestModal,
  type PrSubmissionForm,
} from "@/components/tasks/submit-request-modal";

type WorkspaceTab = "requests" | "discussion" | "activity";

const EMPTY_PR_FORM: PrSubmissionForm = {
  title: "",
  branch: "feat/task-solution",
  filePath: "src/index.ts",
  summary: "",
  codeSnippet: "export function resolveTask() {\n  return true;\n}",
};

function TaskDetailContent({
  task,
  allTasks,
}: {
  task: TaskDetail;
  allTasks: TaskDetail[];
}) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("requests");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    task.requests[0]?.id ?? null
  );
  const [newSubtaskLabel, setNewSubtaskLabel] = useState("");
  const [newComment, setNewComment] = useState("");
  const [copiedLink, triggerCopiedLink] = useTimedFlag(2000);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [prForm, setPrForm] = useState<PrSubmissionForm>(EMPTY_PR_FORM);

  const isOwner = task.createdBy.username === CURRENT_USER.username;
  const taskBackPath = `/tasks/${task.id}`;
  const statusInfo = STATUS_META[task.status];
  const priorityInfo = PRIORITY_META[task.priority];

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
    user: CURRENT_USER.username,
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
          author: CURRENT_USER.name,
          username: CURRENT_USER.username,
          avatar: CURRENT_USER.avatar,
          timestamp: now,
          body,
        },
      ],
      activities: [
        makeActivity("commented", "added a task comment"),
        ...prev.activities,
      ],
    }));
    setNewComment("");
  };

  const handleSubmitInlineComment = (
    requestId: string,
    filePath: string,
    lineNumber: number,
    body: string
  ) => {
    const targetRequest = task.requests.find((r) => r.id === requestId);
    if (!targetRequest) return;
    const now = formatNowTimestamp();

    updateStoredTask(task.id, (prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              reviews: [
                ...req.reviews,
                {
                  id: `rev-${Date.now()}`,
                  reviewer: CURRENT_USER.name,
                  username: CURRENT_USER.username,
                  decision: "commented",
                  comment: body,
                  filePath,
                  lineNumber,
                  timestamp: now,
                },
              ],
            }
          : req
      ),
      activities: [
        makeActivity(
          "commented",
          `commented on #${targetRequest.number} (${filePath}:${lineNumber})`
        ),
        ...prev.activities,
      ],
    }));
  };

  const handleReviewDecision = (
    activeRequest: ContributionRequest,
    decision: "approved" | "changes_requested" | "rejected" | "commented",
    trimmedComment: string,
    completeOnApprove: boolean
  ) => {
    const now = formatNowTimestamp();
    const defaultNote =
      decision === "approved"
        ? "Approved and merged into target branch."
        : trimmedComment;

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
          decision === "approved" ? activeRequest.author.name : prev.assignee,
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
                    reviewer: CURRENT_USER.name,
                    username: CURRENT_USER.username,
                    decision,
                    comment: trimmedComment || defaultNote,
                    timestamp: now,
                  },
                ],
              }
            : req
        ),
        activities: nextActivities,
      };
    });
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
    } catch {
      // Clipboard API unavailable
    } finally {
      triggerCopiedLink();
    }
  };

  const handleSubmitContributionRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prForm.title.trim() || !prForm.summary.trim()) return;

    const codeLines = prForm.codeSnippet.split("\n").map((line, index) => ({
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
    setPrForm(EMPTY_PR_FORM);
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1280px] px-4 py-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <Link
              href="/tasks"
              className="inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-accent"
            >
              <Octicon name="arrowLeft" className="h-4 w-4" />
              Back to Tasks
            </Link>
            <span aria-hidden="true" className="text-fg-subtle">
              /
            </span>
            <span className="text-fg tabular-nums">Task #{task.id}</span>
          </div>

          <span className="hidden text-xs text-fg-muted sm:inline">
            {isOwner ? (
              <>
                Managed by{" "}
                <span className="font-medium text-fg">
                  You (@{CURRENT_USER.username})
                </span>
              </>
            ) : (
              <>
                Published by{" "}
                <Link
                  href={`/profile?developer=${task.createdBy.username}&from=${encodeURIComponent(taskBackPath)}`}
                  className="font-medium text-fg transition-colors hover:text-accent"
                >
                  @{task.createdBy.username}
                </Link>
              </>
            )}
          </span>
        </div>

        <section className="mb-6 rounded-none border border-border-muted bg-panel p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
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
                  className="inline-flex items-center gap-1 font-medium text-fg-muted transition-colors hover:text-accent"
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

              <h1 className="mt-2 text-xl font-bold tracking-tight text-fg [text-wrap:balance] sm:text-2xl">
                {task.title}
              </h1>
              <p className="mt-1.5 text-sm text-fg-muted">{task.summary}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {isOwner ? (
                <>
                  {task.status === "available" && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleStatusChange("in_progress")}
                      className="h-9 whitespace-nowrap shrink-0 px-3.5 text-sm font-medium"
                    >
                      <Octicon name="issueOpened" className="mr-1.5 h-4 w-4" />
                      Move to In Progress
                    </Button>
                  )}

                  {task.status !== "completed" ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => handleStatusChange("completed")}
                      className="h-9 whitespace-nowrap shrink-0 px-4 text-sm font-medium"
                    >
                      <Octicon name="check" className="mr-1.5 h-4 w-4" />
                      Mark as Completed
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleStatusChange("in_progress")}
                      className="h-9 whitespace-nowrap shrink-0 px-4 text-sm font-medium"
                    >
                      <Octicon name="circle" className="mr-1.5 h-4 w-4" />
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
                    className="h-9 whitespace-nowrap shrink-0 px-4 text-sm font-medium"
                  >
                    <Octicon name="gitPullRequest" className="mr-1.5 h-4 w-4" />
                    Submit Request
                  </Button>
                )
              )}

              <Button
                type="button"
                variant="secondary"
                onClick={handleCopyLink}
                className="h-9 whitespace-nowrap shrink-0 px-3.5 text-sm font-medium"
              >
                <Octicon
                  name={copiedLink ? "check" : "share"}
                  className="mr-1.5 h-4 w-4"
                />
                {copiedLink ? "Copied" : "Share"}
              </Button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border-muted pt-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-fg-muted">Pending Review</p>
              <p className="mt-0.5 text-lg font-bold text-fg tabular-nums">
                {pendingRequestsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Approved PRs</p>
              <p className="mt-0.5 text-lg font-bold text-success-fg tabular-nums">
                {approvedRequestsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Checklist</p>
              <p className="mt-0.5 text-lg font-bold text-fg tabular-nums">
                {completedSubtasks}/{task.subtasks.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Target Date</p>
              <p className="mt-0.5 text-lg font-bold text-fg tabular-nums">
                {task.dueDate}
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <section className="overflow-hidden rounded-none border border-border-muted bg-panel">
              <div className="p-6">
                <h2 className="mb-2.5 text-base font-semibold text-fg">
                  Description & Scope
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-fg-muted">
                  {task.description}
                </p>
              </div>

              <div className="border-t border-border-muted p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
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

                <div className="mb-4 h-1.5 w-full overflow-hidden rounded-none bg-canvas-inset">
                  <div
                    className="h-full bg-accent-emphasis transition-all duration-200"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>

                {task.subtasks.length === 0 ? (
                  <p className="py-2 text-sm text-fg-muted">
                    No acceptance checklist items added yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-border-muted rounded-none border border-border-muted bg-canvas-inset/40">
                    {task.subtasks.map((subtask) => (
                      <li key={subtask.id}>
                        <label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-panel-hover/40">
                          <input
                            type="checkbox"
                            checked={subtask.completed}
                            onChange={() => handleToggleSubtask(subtask.id)}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-none border-border-muted accent-accent"
                          />
                          <span
                            className={cn(
                              "text-sm leading-snug",
                              subtask.completed
                                ? "text-fg-subtle line-through"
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
                    className="min-w-0 flex-1 rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={!newSubtaskLabel.trim()}
                    className="h-9 whitespace-nowrap shrink-0 px-3.5"
                  >
                    <Octicon name="plus" className="mr-1 h-3.5 w-3.5" />
                    Add
                  </Button>
                </form>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border-muted">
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
                      "flex cursor-pointer whitespace-nowrap shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                      activeTab === tab.id
                        ? "border-accent text-accent"
                        : "border-transparent text-fg-muted hover:border-border hover:text-fg"
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className="text-xs text-fg-subtle tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === "requests" && (
                  <TaskDiffInspector
                    task={task}
                    isOwner={isOwner}
                    taskBackPath={taskBackPath}
                    selectedRequestId={selectedRequestId}
                    onSelectRequestId={setSelectedRequestId}
                    onSubmitInlineComment={handleSubmitInlineComment}
                    onReviewDecision={handleReviewDecision}
                  />
                )}

                {activeTab === "discussion" && (
                  <div className="space-y-4">
                    <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
                      {task.comments.length === 0 ? (
                        <div className="p-8 text-center">
                          <Octicon
                            name="comment"
                            className="mx-auto mb-2 h-7 w-7 text-fg-subtle"
                          />
                          <p className="text-sm font-medium text-fg">
                            No comments yet
                          </p>
                          <p className="mt-1 text-xs text-fg-muted">
                            Post clarification notes or implementation
                            instructions for contributors below.
                          </p>
                        </div>
                      ) : (
                        task.comments.map((comment) => (
                          <div
                            key={comment.id}
                            className="flex items-start gap-3 p-4"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-muted bg-canvas-inset">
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

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <span className="text-sm font-semibold text-fg">
                                  {comment.author}
                                </span>
                                <span className="text-fg-muted">
                                  @{comment.username}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="text-fg-subtle"
                                >
                                  ·
                                </span>
                                <span className="text-fg-subtle tabular-nums">
                                  {comment.timestamp}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                                {comment.body}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handlePostComment}
                      className="space-y-3 rounded-none border border-border-muted bg-panel p-4"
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
                        className="w-full resize-y rounded-none border border-border-muted bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          disabled={!newComment.trim()}
                          className="h-9 whitespace-nowrap shrink-0 px-4"
                        >
                          <Octicon name="send" className="mr-1.5 h-3.5 w-3.5" />
                          Post comment
                        </Button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
                    {task.activities.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3.5 p-4"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-border-muted bg-canvas-inset">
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
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-fg">
                            <span className="font-semibold">
                              @{activity.user}
                            </span>{" "}
                            <span className="text-fg-muted">
                              {getActivityCopy(activity)}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-fg-subtle tabular-nums">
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

          <TaskDetailSidebar
            task={task}
            isOwner={isOwner}
            taskBackPath={taskBackPath}
            relatedTasks={relatedTasks}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onRepositoryChange={handleRepositoryChange}
          />
        </div>
      </div>

      {showSubmitModal && (
        <SubmitRequestModal
          repository={task.repository}
          ownerUsername={task.createdBy.username}
          form={prForm}
          onChange={setPrForm}
          onClose={() => setShowSubmitModal(false)}
          onSubmit={handleSubmitContributionRequest}
        />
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
