"use client";

import { useState } from "react";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

type TaskStatus = "available" | "in_progress" | "completed";
type TaskPriority = "low" | "medium" | "high";

interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string | null;
  createdAt: string;
  tags: string[];
  createdBy: {
    name: string;
    username: string;
    avatar?: string;
  };
  claimedAt?: string;
  completedAt?: string;
}

interface TaskActivity {
  id: string;
  type: "created" | "claimed" | "released" | "completed";
  user: string;
  timestamp: string;
}

// Mock data - in a real app this would come from API
const TASK_DATA: Task = {
  id: "1",
  title: "Implement authentication system",
  description: "Create login and registration flow with JWT tokens. The authentication system should include:\n\n- User registration with email validation\n- Login with JWT token generation\n- Password reset functionality\n- Session management\n- Role-based access control\n\nThe implementation should follow security best practices and include proper error handling.",
  status: "available",
  priority: "high",
  assignee: null,
  createdAt: "2024-12-14",
  tags: ["backend", "security"],
  createdBy: {
    name: "Carlos Silva",
    username: "carlossilva",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
};

const TASK_ACTIVITIES: TaskActivity[] = [
  {
    id: "1",
    type: "created",
    user: "carlossilva",
    timestamp: "Dec 14, 2024 at 10:30 AM",
  },
];

const priorityColors: Record<TaskPriority, string> = {
  low: "text-fg-muted",
  medium: "text-attention",
  high: "text-danger-fg",
};

const priorityLabels: Record<TaskPriority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

const statusLabels: Record<TaskStatus, string> = {
  available: "Disponível",
  in_progress: "Em Andamento",
  completed: "Concluída",
};

const statusTones: Record<TaskStatus, "default" | "attention" | "success"> = {
  available: "default",
  in_progress: "attention",
  completed: "success",
};

export default function TaskDetailPage({ params }: { params: { id: string } }) {
  const [task, setTask] = useState<Task>(TASK_DATA);
  const [activities, setActivities] = useState<TaskActivity[]>(TASK_ACTIVITIES);

  const handleClaimTask = () => {
    setTask({
      ...task,
      status: "in_progress",
      assignee: "Você",
      claimedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    });
    setActivities([
      ...activities,
      {
        id: Date.now().toString(),
        type: "claimed",
        user: "voce",
        timestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleCompleteTask = () => {
    setTask({
      ...task,
      status: "completed",
      completedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    });
    setActivities([
      ...activities,
      {
        id: Date.now().toString(),
        type: "completed",
        user: "voce",
        timestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleReleaseTask = () => {
    setTask({
      ...task,
      status: "available",
      assignee: null,
      claimedAt: undefined,
    });
    setActivities([
      ...activities,
      {
        id: Date.now().toString(),
        type: "released",
        user: "voce",
        timestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const getActivityIcon = (type: TaskActivity["type"]) => {
    switch (type) {
      case "created":
        return "plus";
      case "claimed":
        return "person";
      case "released":
        return "x";
      case "completed":
        return "check";
      default:
        return "circle";
    }
  };

  const getActivityText = (activity: TaskActivity) => {
    switch (activity.type) {
      case "created":
        return `@${activity.user} created this task`;
      case "claimed":
        return `@${activity.user} claimed this task`;
      case "released":
        return `@${activity.user} released this task`;
      case "completed":
        return `@${activity.user} completed this task`;
      default:
        return "";
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="border-b border-border-muted bg-panel">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link href="/tasks">
            <Button variant="secondary" size="sm">
              <Octicon name="x" size={16} />
              Back to Tasks
            </Button>
          </Link>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-fg">{task.title}</h1>
                <Badge tone={statusTones[task.status]}>{statusLabels[task.status]}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-fg-muted">
                <span className={cn("font-semibold uppercase", priorityColors[task.priority])}>
                  Priority: {priorityLabels[task.priority]}
                </span>
                <span className="flex items-center gap-1.5">
                  <Octicon name="calendar" className="h-3.5 w-3.5" />
                  Created {task.createdAt}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {task.status === "available" && (
                <Button onClick={handleClaimTask}>Claim Task</Button>
              )}
              {task.status === "in_progress" && task.assignee === "Você" && (
                <>
                  <Button variant="ghost" onClick={handleReleaseTask}>
                    Release
                  </Button>
                  <Button onClick={handleCompleteTask}>Complete</Button>
                </>
              )}
              {task.status === "completed" && (
                <Badge tone="success" className="px-4 py-2">
                  <Octicon name="check" size={16} />
                  Completed
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-lg font-semibold text-fg mb-4">Description</h2>
              <div className="prose prose-invert max-w-none text-sm text-fg-muted whitespace-pre-line">
                {task.description}
              </div>
            </div>

            {/* Tags */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-lg font-semibold text-fg mb-4">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {task.tags.map((tag) => (
                  <Badge key={tag} tone="default">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Activity */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-lg font-semibold text-fg mb-4">Activity</h2>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className="h-8 w-8 shrink-0 rounded-full bg-accent/10 flex items-center justify-center">
                      <Octicon name={getActivityIcon(activity.type)} className="h-4 w-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-fg">{getActivityText(activity)}</p>
                      <p className="text-xs text-fg-muted mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Created By */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                Created By
              </h2>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden border border-border/50">
                  {task.createdBy.avatar ? (
                    <img
                      src={task.createdBy.avatar}
                      alt={task.createdBy.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-panel-hover">
                      <span className="text-lg font-bold text-fg">
                        {task.createdBy.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-fg">{task.createdBy.name}</h3>
                  <p className="text-xs text-fg-muted">@{task.createdBy.username}</p>
                </div>
              </div>
            </div>

            {/* Assignee */}
            {task.assignee && (
              <div className="rounded-lg border border-border-muted bg-panel p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                  Assigned To
                </h2>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden border border-border/50 bg-accent/10 flex items-center justify-center">
                    <span className="text-lg font-bold text-accent">
                      {task.assignee.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-fg">{task.assignee}</h3>
                    {task.claimedAt && (
                      <p className="text-xs text-fg-muted">Claimed {task.claimedAt}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* No Assignee */}
            {!task.assignee && (
              <div className="rounded-lg border border-border-muted bg-panel p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                  Assigned To
                </h2>
                <p className="text-sm text-fg-muted">This task is not assigned to anyone.</p>
              </div>
            )}

            {/* Timeline */}
            <div className="rounded-lg border border-border-muted bg-panel p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-muted mb-4">
                Timeline
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Octicon name="calendar" className="h-4 w-4 text-fg-muted" />
                  <div className="flex-1">
                    <p className="text-xs text-fg-muted">Created</p>
                    <p className="text-sm text-fg">{task.createdAt}</p>
                  </div>
                </div>
                {task.claimedAt && (
                  <div className="flex items-center gap-3">
                    <Octicon name="person" className="h-4 w-4 text-fg-muted" />
                    <div className="flex-1">
                      <p className="text-xs text-fg-muted">Claimed</p>
                      <p className="text-sm text-fg">{task.claimedAt}</p>
                    </div>
                  </div>
                )}
                {task.completedAt && (
                  <div className="flex items-center gap-3">
                    <Octicon name="check" className="h-4 w-4 text-fg-muted" />
                    <div className="flex-1">
                      <p className="text-xs text-fg-muted">Completed</p>
                      <p className="text-sm text-fg">{task.completedAt}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
