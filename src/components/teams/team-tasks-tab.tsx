"use client";

import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterPills, SearchInput } from "@/components/ui/filter-bar";
import { cn } from "@/lib/utils";
import type { TeamDetail } from "@/lib/teams";
import {
  CURRENT_USER,
  type TaskDetail,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";

export type TaskStatusFilter = "All" | "Available" | "In Progress" | "Completed";

const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  available: "Available",
  in_progress: "In Progress",
  completed: "Completed",
};

const TASK_STATUS_TONES: Record<TaskStatus, "default" | "attention" | "success"> = {
  available: "default",
  in_progress: "attention",
  completed: "success",
};

const TASK_PRIORITY_CLASSES: Record<TaskPriority, string> = {
  low: "text-fg-muted",
  medium: "text-attention",
  high: "text-danger-fg",
};

export const TASK_FILTER_TO_STATUS: Record<
  Exclude<TaskStatusFilter, "All">,
  TaskStatus
> = {
  Available: "available",
  "In Progress": "in_progress",
  Completed: "completed",
};

export function buildStarterTeamTasks(team: TeamDetail): TaskDetail[] {
  const projects = team.teamProjects;
  if (projects.length === 0) return [];
  const lead = team.teamMembers[0];
  const templates: Array<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    estimate: string;
    tags: string[];
  }> = [
    {
      title: `Audit test coverage for ${projects[0].name}`,
      description: `Add integration tests and verify CI stability across critical paths in ${projects[0].name}.`,
      status: "available",
      priority: "high",
      estimate: "6h",
      tags: [projects[0].language.toLowerCase(), "testing"],
    },
    {
      title: `Update release docs for ${projects[Math.min(1, projects.length - 1)].name}`,
      description:
        "Document breaking changes, migration steps, and typed usage examples for the next release.",
      status: "in_progress",
      priority: "medium",
      estimate: "4h",
      tags: ["docs", "release"],
    },
    {
      title: "Improve performance benchmarks",
      description: `Profile hot paths and publish baseline metrics for ${projects[0].name} pull requests.`,
      status: "completed",
      priority: "low",
      estimate: "5h",
      tags: ["performance", "dx"],
    },
  ];

  return templates.map((tpl, idx) => {
    const project = projects[idx % projects.length];
    return {
      id: `${team.id}-task-${idx + 1}`,
      title: tpl.title,
      summary: tpl.description,
      description: tpl.description,
      status: tpl.status,
      priority: tpl.priority,
      assignee: tpl.status === "available" ? null : lead?.name ?? "Sarah Chen",
      assigneeUsername: tpl.status === "available" ? undefined : lead?.username,
      createdAt: "2025-02-10",
      dueDate: "2025-03-01",
      estimate: tpl.estimate,
      repository: project.name,
      projectId: project.id,
      tags: tpl.tags,
      createdBy: {
        name: lead?.name ?? "Sarah Chen",
        username: lead?.username ?? "sarahchen",
        avatar: lead?.avatar,
      },
      subtasks: [],
      comments: [],
      activities: [],
      requests: [],
    };
  });
}

interface TeamTasksTabProps {
  tasks: TaskDetail[];
  storedTaskIds: Set<string>;
  isTeamAdmin: boolean;
  taskQuery: string;
  onTaskQueryChange: (value: string) => void;
  taskStatusFilter: TaskStatusFilter;
  onTaskStatusFilterChange: (value: TaskStatusFilter) => void;
  onOpenCreateModal: () => void;
  onUpdateStatus: (
    taskId: string,
    patch: Partial<TaskDetail>,
    successMessage: string
  ) => void;
}

export function TeamTasksTab({
  tasks,
  storedTaskIds,
  isTeamAdmin,
  taskQuery,
  onTaskQueryChange,
  taskStatusFilter,
  onTaskStatusFilterChange,
  onOpenCreateModal,
  onUpdateStatus,
}: TeamTasksTabProps) {
  return (
    <div className="space-y-5">
      {/* Tasks Toolbar */}
      <div className="bg-panel rounded-none border border-border-muted p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            placeholder="Filter team tasks..."
            value={taskQuery}
            onChange={onTaskQueryChange}
            className="sm:max-w-xs"
          />

          {isTeamAdmin ? (
            <Button
              type="button"
              size="sm"
              onClick={onOpenCreateModal}
              className="self-start sm:self-auto shrink-0"
            >
              <Octicon name="plus" className="h-4 w-4 shrink-0" />
              New Task
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-fg-subtle shrink-0">
              <Octicon name="lock" className="h-3.5 w-3.5 shrink-0" />
              Admins publish tasks
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-border-muted/60">
          <FilterPills<TaskStatusFilter>
            options={["All", "Available", "In Progress", "Completed"]}
            value={taskStatusFilter}
            onChange={onTaskStatusFilterChange}
          />
          <span className="text-xs text-fg-muted tabular-nums">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Tasks Grid (up to 3 columns) */}
      {tasks.length === 0 ? (
        <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
          <Octicon
            name="checklist"
            className="h-8 w-8 text-fg-subtle mx-auto mb-2"
          />
          <p className="text-sm font-medium text-fg">No matching team tasks</p>
          <p className="text-xs text-fg-muted mt-1">
            {isTeamAdmin
              ? "Adjust the filters or publish a new task for a team project."
              : "Adjust the filters to view other tasks from this team."}
          </p>
          {(taskQuery || taskStatusFilter !== "All") && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                onTaskQueryChange("");
                onTaskStatusFilterChange("All");
              }}
            >
              Reset filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => {
            const isStored = storedTaskIds.has(task.id);
            const isMine =
              task.assignee === CURRENT_USER.name ||
              task.assigneeUsername === CURRENT_USER.username;

            return (
              <article
                key={task.id}
                className="group flex h-full min-w-0 flex-col gap-3.5 rounded-none border border-border-muted bg-panel p-4 transition-colors hover:border-accent/50"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-fg-muted">
                    <Octicon
                      name="repo"
                      className="h-3.5 w-3.5 shrink-0 text-fg-subtle"
                    />
                    <span className="truncate">{task.repository}</span>
                  </span>
                  <Badge
                    tone={TASK_STATUS_TONES[task.status]}
                    className="text-[10px] shrink-0"
                  >
                    {TASK_STATUS_LABELS[task.status]}
                  </Badge>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  {isStored ? (
                    <Link
                      href={`/tasks/${task.id}`}
                      className="block text-sm font-semibold text-fg leading-snug line-clamp-2 group-hover:text-accent transition-colors"
                    >
                      {task.title}
                    </Link>
                  ) : (
                    <h3 className="text-sm font-semibold text-fg leading-snug line-clamp-2">
                      {task.title}
                    </h3>
                  )}
                  <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {task.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {task.tags.slice(0, 2).map((tag) => (
                      <Badge
                        key={tag}
                        tone="default"
                        className="text-[10px]"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {task.tags.length > 2 && (
                      <Badge tone="default" className="text-[10px]">
                        +{task.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border-muted pt-3">
                  <div className="flex min-w-0 flex-col gap-0.5 text-[11px]">
                    <span
                      className={cn(
                        "font-semibold uppercase tracking-wide",
                        TASK_PRIORITY_CLASSES[task.priority]
                      )}
                    >
                      {task.priority}
                    </span>
                    <span className="truncate text-fg-muted">
                      {task.assignee ?? "Unassigned"}
                    </span>
                  </div>

                  {task.status === "available" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="shrink-0"
                      onClick={() =>
                        onUpdateStatus(
                          task.id,
                          {
                            status: "in_progress",
                            assignee: CURRENT_USER.name,
                            assigneeUsername: CURRENT_USER.username,
                            claimedAt: new Date().toISOString().split("T")[0],
                          },
                          "Task claimed."
                        )
                      }
                    >
                      Claim
                    </Button>
                  )}

                  {task.status === "in_progress" && isMine && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          onUpdateStatus(
                            task.id,
                            {
                              status: "available",
                              assignee: null,
                              assigneeUsername: undefined,
                              claimedAt: undefined,
                            },
                            "Task released."
                          )
                        }
                      >
                        Release
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() =>
                          onUpdateStatus(
                            task.id,
                            {
                              status: "completed",
                              completedAt: new Date()
                                .toISOString()
                                .split("T")[0],
                            },
                            "Task completed."
                          )
                        }
                      >
                        Done
                      </Button>
                    </div>
                  )}

                  {task.status === "completed" && (
                    <Badge tone="success" className="shrink-0">
                      <Octicon name="check" className="h-3 w-3" />
                    </Badge>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
