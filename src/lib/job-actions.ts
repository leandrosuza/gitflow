"use client";

import { useSyncExternalStore } from "react";

const EMPTY: ReadonlySet<string> = new Set();

// In-memory only — mock state resets on reload, nothing is persisted.
let savedIds: Set<string> = new Set();
let appliedIds: Set<string> = new Set();

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function emit() {
  listeners.forEach((l) => l());
}

export function toggleSavedJob(id: string) {
  const next = new Set(savedIds);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  savedIds = next;
  emit();
}

export function markJobApplied(id: string) {
  if (!appliedIds.has(id)) {
    appliedIds = new Set(appliedIds).add(id);
    emit();
  }
}

function getSavedSnapshot(): Set<string> {
  return savedIds;
}

function getAppliedSnapshot(): Set<string> {
  return appliedIds;
}

export function useSavedJobs(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, getSavedSnapshot, () => EMPTY);
}

export function useAppliedJobs(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, getAppliedSnapshot, () => EMPTY);
}
