"use client";

import { useState } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";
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
      name: "Carlos Silva",
      username: "carlossilva",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    },
  },
  {
    id: "2",
    title: "Design dashboard UI",
    description: "Create wireframes and high-fidelity mockups for the main dashboard",
    status: "in_progress",
    priority: "medium",
    assignee: "João Silva",
    createdAt: "2024-12-13",
    tags: ["frontend", "design"],
    createdBy: {
      name: "Ana Costa",
      username: "anacosta",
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
      name: "Pedro Santos",
      username: "pedrosantos",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    },
  },
  {
    id: "4",
    title: "Optimize database queries",
    description: "Improve performance of slow queries and add proper indexing",
    status: "completed",
    priority: "high",
    assignee: "Maria Santos",
    createdAt: "2024-12-10",
    tags: ["database", "performance"],
    createdBy: {
      name: "Lucas Oliveira",
      username: "lucasoliveira",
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
      name: "Julia Ferreira",
      username: "juliaferreira",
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
  available: "Disponível",
  in_progress: "Em Andamento",
  completed: "Concluída",
};

const statusTones: Record<TaskStatus, "default" | "attention" | "success"> = {
  available: "default",
  in_progress: "attention",
  completed: "success",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | "all">("all");
  const [filterPriority, setFilterPriority] = useState<TaskPriority | "all">("all");
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskPriority,
    tags: "",
  });

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus !== "all" && task.status !== filterStatus) return false;
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;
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
        name: "Você",
        username: "voce",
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
          ? { ...task, status: "in_progress" as TaskStatus, assignee: "Você", claimedAt: new Date().toISOString().split("T")[0] }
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
        title="Tasks"
        description="Track your tasks, manage issues and pull requests, and stay on top of your development workflow."
      />

      <div className="w-full px-6 py-8">
        {/* Header with filters and create button */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as TaskStatus | "all")}
              className="rounded-md border border-border bg-panel px-3 py-2 text-sm text-fg outline-none focus:border-accent"
            >
              <option value="all">Todos os Status</option>
              <option value="available">Disponível</option>
              <option value="in_progress">Em Andamento</option>
              <option value="completed">Concluída</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as TaskPriority | "all")}
              className="rounded-md border border-border bg-panel px-3 py-2 text-sm text-fg outline-none focus:border-accent"
            >
              <option value="all">Todas as Prioridades</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>

            <Badge tone="default" className="px-3 py-2">
              {filteredTasks.length} tarefa{filteredTasks.length !== 1 ? "s" : ""}
            </Badge>
          </div>

          <Button onClick={() => setShowCreateModal(true)} size="md">
            <Octicon name="plus" size={16} />
            Nova Tarefa
          </Button>
        </div>

        {/* Tasks Grid */}
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center rounded-lg border border-border bg-panel">
            <p className="text-fg-muted">Nenhuma tarefa encontrada com os filtros atuais.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <div className="rounded-lg border border-border bg-panel p-4 flex flex-col gap-3 hover:border-accent transition-colors cursor-pointer">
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
                        Prioridade: {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Média" : "Baixa"}
                      </span>
                      <span className="text-xs text-fg-muted">
                        {task.assignee ? `Responsável: ${task.assignee}` : "Sem responsável"}
                      </span>
                    </div>

                    {task.status === "available" && (
                      <Button size="sm" variant="secondary" onClick={(e) => { e.preventDefault(); handleClaimTask(task.id); }}>
                        Acolher
                      </Button>
                    )}

                    {task.status === "in_progress" && task.assignee === "Você" && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={(e) => { e.preventDefault(); handleReleaseTask(task.id); }}>
                          Liberar
                        </Button>
                        <Button size="sm" variant="primary" onClick={(e) => { e.preventDefault(); handleCompleteTask(task.id); }}>
                          Concluir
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
        )}
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-lg border border-border bg-panel p-6 flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-fg">Criar Nova Tarefa</h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Título
              </label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Digite o título da tarefa"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Descrição
              </label>
              <textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Descreva a tarefa em detalhes"
                className="w-full rounded-md border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent focus:ring-1 focus:ring-accent min-h-[100px]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Prioridade
              </label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}
                className="w-full rounded-md border border-border bg-canvas-inset px-3 py-2.5 text-sm text-fg outline-none focus:border-accent"
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-fg-muted">
                Tags (separadas por vírgula)
              </label>
              <Input
                value={newTask.tags}
                onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                placeholder="frontend, backend, design..."
              />
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateTask}>Criar Tarefa</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
