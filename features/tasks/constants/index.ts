import type { TaskPriority, TaskStatus } from "../types";

interface TaskOptionDisplay {
  label: string;
  badge: string; // badge background and text
  dot: string; // board column marker
}

/** Statuses in workflow order. The only place task labels and colours live. */
export const TASK_STATUS_DISPLAY: Record<TaskStatus, TaskOptionDisplay> = {
  TODO: {
    label: "To Do",
    badge:
      "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300",
    dot: "bg-neutral-500",
  },
  IN_PROGRESS: {
    label: "In Progress",
    badge: "bg-blue-200 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  REVIEW: {
    label: "In Review",
    badge: "bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  DONE: {
    label: "Done",
    badge: "bg-green-200 text-green-700 dark:bg-green-900 dark:text-green-300",
    dot: "bg-green-500",
  },
};

export const TASK_PRIORITY_DISPLAY: Record<TaskPriority, TaskOptionDisplay> = {
  LOW: {
    label: "Low",
    badge:
      "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300",
    dot: "bg-neutral-500",
  },
  MEDIUM: {
    label: "Medium",
    badge: "bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  HIGH: {
    label: "High",
    badge: "bg-red-200 text-red-700 dark:bg-red-900 dark:text-red-300",
    dot: "bg-red-500",
  },
};

export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"] as const;
export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
