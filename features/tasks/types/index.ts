import type { Dto, DtoWith } from "@/types";

export type Task = DtoWith<
  "TaskResponse",
  "id" | "title" | "status" | "priority" | "createdAt" | "updatedAt"
>;
export type TaskStatus = Task["status"];
export type TaskPriority = Task["priority"];

export type CreateTaskInput = Dto<"TaskRequest">;

export type UpdateTaskInput = Partial<CreateTaskInput> & { id: number };

/** What the task form submits: an id when editing */
export type SaveTaskInput = CreateTaskInput & {
  id?: number;
  unassign?: boolean;
};

export interface TaskFilters {
  status?: TaskStatus | TaskStatus[];
  priority?: TaskPriority | TaskPriority[];
  assignedToId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface TasksState {
  selectedTask: Task | null;
  viewMode: "kanban" | "table";
  filters: TaskFilters;
  isCreatingTask: boolean;
  isEditingTask: boolean;
}

export type ViewMode = "kanban" | "table";

// Kanban column type
export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
}
