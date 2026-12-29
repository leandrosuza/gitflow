"use client";

import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";
import {
  WORKSPACE_REPOSITORIES,
  type TaskDetail,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";
import {
  PRIORITY_META,
  REQUEST_STATUS_META,
  STATUS_META,
} from "@/components/tasks/task-meta";

interface TaskDetailSidebarProps {
  task: TaskDetail;
  isOwner: boolean;
  taskBackPath: string;
  relatedTasks: TaskDetail[];
  onStatusChange: (status: TaskStatus) => void;
  onPriorityChange: (priority: TaskPriority) => void;
  onRepositoryChange: (repoId: string) => void;
}

export function TaskDetailSidebar({
  task,
  isOwner,
  taskBackPath,
  relatedTasks,
  onStatusChange,
  onPriorityChange,
  onRepositoryChange,
}: TaskDetailSidebarProps) {
  const statusInfo = STATUS_META[task.status];
  const priorityInfo = PRIORITY_META[task.priority];

  return (
    <aside className="space-y-4">
      <div className="space-y-3 rounded-none border border-border-muted bg-panel p-4">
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
                  onChange={(e) => onStatusChange(e.target.value as TaskStatus)}
                  className="cursor-pointer rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent"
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
                    onPriorityChange(e.target.value as TaskPriority)
                  }
                  className="cursor-pointer rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent"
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
                  onChange={(e) => onRepositoryChange(e.target.value)}
                  className="w-full cursor-pointer rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg outline-none focus:border-accent"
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
            <dd className="max-w-[175px] truncate">
              <Link
                href={`/projects/${task.projectId}`}
                className="font-medium text-accent hover:underline"
              >
                {task.repository} →
              </Link>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Estimate</dt>
            <dd className="font-medium text-fg tabular-nums">
              {task.estimate}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-fg-muted">Target date</dt>
            <dd className="font-medium text-fg tabular-nums">
              {task.dueDate}
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-4 rounded-none border border-border-muted bg-panel p-4">
        <div>
          <h2 className="mb-2.5 text-sm font-semibold text-fg">
            Owner & Contributors
          </h2>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-muted bg-canvas-inset">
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

            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-fg-subtle">
                {isOwner ? "Task Owner (You)" : "Task Owner"}
              </p>
              <Link
                href={
                  isOwner
                    ? "/profile"
                    : `/profile?developer=${task.createdBy.username}&from=${encodeURIComponent(taskBackPath)}`
                }
                className="block truncate text-sm font-medium text-fg transition-colors hover:text-accent"
              >
                {task.createdBy.name} · @{task.createdBy.username}
              </Link>
            </div>
          </div>

          <div className="mt-3 border-t border-border-muted pt-3">
            <p className="mb-2 text-xs text-fg-muted">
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
                      className="group flex min-w-0 items-center gap-2.5"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-muted bg-canvas-inset">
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
                        <p className="truncate text-xs font-medium text-fg group-hover:text-accent">
                          {req.author.name}
                        </p>
                        <p className="truncate text-[11px] text-fg-subtle">
                          #{req.number} · {REQUEST_STATUS_META[req.status].label}
                        </p>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border-muted pt-3">
          <h3 className="mb-2 text-xs font-semibold text-fg">Labels</h3>
          <div className="flex flex-wrap gap-1.5">
            {task.tags.length === 0 ? (
              <span className="text-xs text-fg-subtle">No labels</span>
            ) : (
              task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs text-fg-muted"
                >
                  <Octicon name="tag" className="h-3 w-3 text-fg-subtle" />
                  {tag}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-none border border-border-muted bg-panel p-4">
        <h2 className="text-sm font-semibold text-fg">Timeline</h2>
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Octicon
              name="calendar"
              className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle"
            />
            <div>
              <p className="text-fg-muted">Published</p>
              <p className="font-medium text-fg tabular-nums">
                {task.createdAt}
              </p>
            </div>
          </div>

          {task.claimedAt && (
            <div className="flex items-start gap-2.5">
              <Octicon
                name="gitPullRequest"
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              />
              <div>
                <p className="text-fg-muted">First Submission</p>
                <p className="font-medium text-fg tabular-nums">
                  {task.claimedAt}
                </p>
              </div>
            </div>
          )}

          {task.completedAt && (
            <div className="flex items-start gap-2.5">
              <Octicon
                name="check"
                className="mt-0.5 h-4 w-4 shrink-0 text-success-fg"
              />
              <div>
                <p className="text-fg-muted">Completed</p>
                <p className="font-medium text-fg tabular-nums">
                  {task.completedAt}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-none border border-border-muted bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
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
              className="group block"
            >
              <p className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent">
                {other.title}
              </p>
              <p className="mt-0.5 text-xs text-fg-muted">
                {STATUS_META[other.status].label} · {other.repository}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
