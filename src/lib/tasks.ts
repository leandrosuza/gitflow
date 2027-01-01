"use client";

import { useSyncExternalStore } from "react";
import { TASKS_DATA, type TaskDetail } from "./tasks-data";

export * from "./tasks-data";

const STORAGE_KEY = "gitflow_tasks_v3";
const TASKS_UPDATED_EVENT = "gitflow-tasks-updated";

let cachedTasks: TaskDetail[] | null = null;

function isValidTaskEntry(value: unknown): value is TaskDetail {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<TaskDetail>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    Array.isArray(candidate.subtasks)
  );
}

function readTasksSnapshot(): TaskDetail[] {
  if (typeof window === "undefined") return TASKS_DATA;
  if (cachedTasks) return cachedTasks;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValidTaskEntry)) {
        cachedTasks = parsed;
        return cachedTasks;
      }
    }
  } catch {
    cachedTasks = TASKS_DATA;
    return cachedTasks;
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

function writeTasksStore(nextTasks: TaskDetail[]) {
  cachedTasks = nextTasks;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
    } catch {
      void 0;
    }
    window.dispatchEvent(new Event(TASKS_UPDATED_EVENT));
  }
}

export function updateStoredTask(
  taskId: string,
  updater: (task: TaskDetail) => TaskDetail
) {
  const current = readTasksSnapshot();
  if (!current.some((t) => t.id === taskId)) return;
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
