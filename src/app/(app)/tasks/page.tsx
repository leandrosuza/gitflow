"use client";

import { useCallback, useRef, useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FilterBar,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { Octicon } from "@/components/ui/octicon";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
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

const mockTasks: Task[] = [
  {
    id: "1",
    title: "Implement authentication system",
    description: "Create login and registration flow with JWT tokens",
    status: "available",
    priority: "high",
    assignee: null,
    createdAt: "2024-12-14",
    tags: ["backend", "security"],
    createdBy: {
      name: "Daniel Brooks",
      username: "danielbrooks",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    },
  },
  {
    id: "2",
    title: "Design dashboard UI",
    description: "Create wireframes and high-fidelity mockups for the main dashboard",
    status: "in_progress",
    priority: "medium",
    assignee: "Jordan Lee",
    createdAt: "2024-12-13",
    tags: ["frontend", "design"],
    createdBy: {
      name: "Emily Carter",
      username: "emilycarter",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    },
    claimedAt: "2024-12-14",
  },
  {
    id: "3",
    title: "Write unit tests for API",
    description: "Add comprehensive test coverage for all REST endpoints",
    status: "available",
    priority: "medium",
    assignee: null,
    createdAt: "2024-12-12",
    tags: ["testing", "backend"],
    createdBy: {
      name: "Liam Parker",
      username: "liamparker",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    },
  },
  {
    id: "4",
    title: "Optimize database queries",
    description: "Improve performance of slow queries and add proper indexing",
    status: "completed",
    priority: "high",
    assignee: "Sophia Patel",
    createdAt: "2024-12-10",
    tags: ["database", "performance"],
    createdBy: {
      name: "Ryan Miller",
      username: "ryanmiller",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    },
    claimedAt: "2024-12-11",
    completedAt: "2024-12-13",
  },
  {
    id: "5",
    title: "Add dark mode support",
    description: "Implement theme switching for light and dark modes",
    status: "available",
    priority: "low",
    assignee: null,
    createdAt: "2024-12-15",
    tags: ["frontend", "ui"],
    createdBy: {
      name: "Hannah Kim",
      username: "hannahkim",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    },
  },
];

const priorityColors: Record<TaskPriority, string> = {
  low: "text-fg-muted",
  medium: "text-attention",
  high: "text-danger-fg",
};

const statusLabels: Record<TaskStatus, string> = {
  available: "Available",
  in_progress: "In Progress",
  completed: "Completed",
};

const statusTones: Record<TaskStatus, "default" | "attention" | "success"> = {
  available: "default",
  in_progress: "attention",
  completed: "success",
};

type StatusFilter = TaskStatus | "all";
type PriorityFilter = TaskPriority | "all";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

const PRIORITY_FILTERS = [
  { value: "all", label: "All" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
] as const;

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const batchRef = useRef(1);
  const [hasMore, setHasMore] = useState(true);
  const MAX_BATCHES = 4;

  const handleLoadMore = useCallback(() => {
    batchRef.current += 1;
    const nextBatch = batchRef.current;
    if (nextBatch >= MAX_BATCHES) setHasMore(false);
    setTasks((curr) => [
      ...curr,
      ...mockTasks.map((t, idx) => ({
        ...t,
        id: `${t.id}-batch-${nextBatch}-${idx}`,
      })),
    ]);
  }, []);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("all");
  const [filterPriority, setFilterPriority] = useState<PriorityFilter>("all");
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskPriority,
    tags: "",
  });

  const query = searchQuery.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus !== "all" && task.status !== filterStatus) return false;
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;
    if (
      query &&
      !task.title.toLowerCase().includes(query) &&
      !task.description.toLowerCase().includes(query) &&
      !task.tags.some((tag) => tag.toLowerCase().includes(query))
    )
      return false;
    return true;
  });

  const handleCreateTask = () => {
    if (!newTask.title.trim() || !newTask.description.trim()) return;

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      description: newTask.description,
      status: "available",
      priority: newTask.priority,
      assignee: null,
      createdAt: new Date().toISOString().split("T")[0],
      tags: newTask.tags.split(",").map((t) => t.trim()).filter(Boolean),
      createdBy: {
        name: "You",
        username: "you",
      },
    };

    setTasks([task, ...tasks]);
    setNewTask({ title: "", description: "", priority: "medium", tags: "" });
    setShowCreateModal(false);
  };

  const handleClaimTask = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "in_progress" as TaskStatus, assignee: "You", claimedAt: new Date().toISOString().split("T")[0] }
          : task
      )
    );
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "completed" as TaskStatus, completedAt: new Date().toISOString().split("T")[0] }
          : task
      )
    );
  };

  const handleReleaseTask = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "available" as TaskStatus, assignee: null, claimedAt: undefined }
          : task
      )
    );
  };

  return (
    <div>
      <PageBanner
        eyebrow="Workflow"
        title="Tasks"
        description="Track your tasks, manage issues and pull requests, and stay on top of your development workflow."
      />

      <div className="w-full px-6 py-8">
        {/* Search + filters + create */}
        <FilterBar className="mb-8">
          <SearchInput
            placeholder="Search tasks, tags..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="sm:max-w-xs"
          />
          <FilterGroup
            label="Status"
            options={STATUS_FILTERS}
            value={filterStatus}
            onChange={setFilterStatus}
          />
          <FilterGroup
            label="Priority"
            options={PRIORITY_FILTERS}
            value={filterPriority}
            onChange={setFilterPriority}
          />
          <Badge tone="default" className="ml-auto px-3 py-1.5">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""}
          </Badge>
          <Button size="sm" onClick={() => setShowCreateModal(true)}>
            <Octicon name="plus" size={16} />
            New Task
          </Button>
        </FilterBar>

        {/* Tasks Grid */}
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center rounded-none border border-border bg-panel">
            <p className="text-fg-muted">No tasks found matching the current filters.</p>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <div className="rounded-none border border-border bg-panel p-4 flex flex-col gap-3 hover:border-accent transition-colors cursor-pointer">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-fg">{task.title}</h3>
                    <Badge tone={statusTones[task.status]}>{statusLabels[task.status]}</Badge>
                  </div>
                  <p className="text-sm text-fg-muted">{task.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {task.tags.map((tag) => (
                      <Badge key={tag} tone="default" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-3 mt-auto">
                    <div className="flex flex-col gap-1">
                      <span className={`text-xs font-semibold uppercase ${priorityColors[task.priority]}`}>
                        Priority: {task.priority === "high" ? "High" : task.priority === "medium" ? "Medium" : "Low"}
                      </span>
                      <span className="text-xs text-fg-muted">
                        {task.assignee ? `Assignee: ${task.assignee}` : "Unassigned"}
                      </span>
                    </div>

                    {task.status === "available" && (
                      <Button size="sm" variant="secondary" onClick={(e) => { e.preventDefault(); handleClaimTask(task.id); }}>
                        Claim
                      </Button>
                    )}

                    {task.status === "in_progress" && task.assignee === "You" && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={(e) => { e.preventDefault(); handleReleaseTask(task.id); }}>
                          Release
                        </Button>
                        <Button size="sm" variant="primary" onClick={(e) => { e.preventDefault(); handleCompleteTask(task.id); }}>
                          Complete
                        </Button>
                      </div>
                    )}

                    {task.status === "completed" && (
                      <Badge tone="success">
                        <Octicon name="check" size={12} />
                      </Badge>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredTasks.length > 0 && (
            <InfiniteScrollSentinel
              onLoadMore={handleLoadMore}
              hasMore={hasMore}
              totalLoaded={filteredTasks.length}
              itemLabel="tasks"
            />
          )}
        </>
        )}
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-none border border-border bg-panel p-6 flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-fg">Create New Task</h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Title
              </label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Enter task title"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Description
              </label>
              <textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Describe the task in detail"
                className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent focus:ring-1 focus:ring-accent min-h-[100px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Priority
              </label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}
                className="w-full rounded-none border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg outline-none focus:border-accent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Tags (comma-separated)
              </label>
              <Input
                value={newTask.tags}
                onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                placeholder="frontend, backend, design..."
              />
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTask}>Create Task</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
