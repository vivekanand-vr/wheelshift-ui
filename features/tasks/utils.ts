import { parseISO } from "date-fns";
import type { FieldDef } from "@/lib/fields";
import type { Task, TaskBoard, TaskStatus } from "./api";

/** In workflow order */
export const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "REVIEW",
  "DONE",
] as const satisfies readonly TaskStatus[];

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export const TASK_FIELDS: FieldDef[] = [
  {
    name: "title",
    label: "Title",
    type: "text",
    maxLength: 128,
    required: true,
  },
  {
    name: "priority",
    label: "Priority",
    type: "choice",
    options: TASK_PRIORITIES,
    buttons: true,
  },
  { name: "dueDate", label: "Due date", type: "date", notPast: true },
  { name: "tags", label: "Tags, separated by commas", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
];

/** "a, b,, a" → ["a", "b"] */
export const toTags = (text: string) => [
  ...new Set(
    text
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
  ),
];

/** The one step that assignees may take themselves */
const NEXT: Partial<Record<TaskStatus, TaskStatus>> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "REVIEW",
};

/**
 * Where a user may move a task. Same rule as the API, whose `allowedActions`
 * come only with a single task and not with the board.
 */
export function movesOf(
  { status, assigneeId }: Pick<Task, "status" | "assigneeId">,
  { userId, isManager }: { userId?: number; isManager: boolean }
): TaskStatus[] {
  if (isManager) return TASK_STATUSES.filter((target) => target !== status);
  const next = NEXT[status];
  return next && userId !== undefined && assigneeId === userId ? [next] : [];
}

/** The board after a move, shown while the API saves it */
export function moveOnBoard(
  board: TaskBoard,
  id: number,
  target: TaskStatus
): TaskBoard {
  const source = TASK_STATUSES.find((status) =>
    board.columns[status].some((task) => task.id === id)
  );
  const task = source && board.columns[source].find((task) => task.id === id);
  if (!source || !task || source === target) return board;
  return {
    ...board,
    columns: {
      ...board.columns,
      [source]: board.columns[source].filter((other) => other !== task),
      [target]: [{ ...task, status: target }, ...board.columns[target]],
    },
    totals: {
      ...board.totals,
      [source]: board.totals[source] - 1,
      [target]: board.totals[target] + 1,
    },
  };
}

export const isOverdue = (
  { dueDate, status }: Pick<Task, "dueDate" | "status">,
  now = new Date()
) => !!dueDate && status !== "DONE" && parseISO(dueDate) < now;
