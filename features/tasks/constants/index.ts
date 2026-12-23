import { statusTone, TONES } from "@/lib/constants/status";
import { enumLabel } from "@/lib/format";
import type { TaskPriority, TaskStatus } from "../types";

interface TaskOptionDisplay {
  label: string;
  badge: string; // badge background and text
  dot: string; // board column marker
}

const displayOf = <T extends string>(options: readonly T[]) =>
  Object.fromEntries(
    options.map((option) => [
      option,
      { label: enumLabel(option), ...TONES[statusTone(option)] },
    ])
  ) as Record<T, TaskOptionDisplay>;

/** Statuses in workflow order */
export const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "REVIEW",
  "DONE",
] as const satisfies readonly TaskStatus[];
export const TASK_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
] as const satisfies readonly TaskPriority[];

export const TASK_STATUS_DISPLAY = displayOf<TaskStatus>(TASK_STATUSES);
export const TASK_PRIORITY_DISPLAY = displayOf<TaskPriority>(TASK_PRIORITIES);
