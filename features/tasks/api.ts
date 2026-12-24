import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { EmployeeOption } from "@/components/pickers";
import { useRefreshDeals } from "@/hooks/useRefreshDeals";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, Dto, DtoWith, Page } from "@/types";
import { moveOnBoard, TASK_STATUSES } from "./utils";

export type Task = DtoWith<
  "TaskResponse",
  "id" | "title" | "status" | "priority" | "createdAt" | "updatedAt"
>;
export type TaskStatus = Task["status"];

export interface TaskBoard {
  columns: Record<TaskStatus, Task[]>;
  /** Full counts; a column holds only the first tasks */
  totals: Record<TaskStatus, number>;
}

export const taskKeys = {
  all: ["tasks"] as const,
  boards: () => [...taskKeys.all, "board"] as const,
  detail: (id: number) => [...taskKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export interface TaskFilters {
  search?: string;
  /** Employee id */
  assignee?: string;
  priority?: string;
}

const toBoard = (
  tasksOf: (status: TaskStatus) => Task[],
  totalOf: (status: TaskStatus) => number
): TaskBoard => ({
  columns: Object.fromEntries(
    TASK_STATUSES.map((status) => [status, tasksOf(status)])
  ) as TaskBoard["columns"],
  totals: Object.fromEntries(
    TASK_STATUSES.map((status) => [status, totalOf(status)])
  ) as TaskBoard["totals"],
});

/** The board endpoint knows no text, so a search asks for each column. */
const searchBoard = async ({ search, assignee, priority }: TaskFilters) => {
  const pages = await Promise.all(
    TASK_STATUSES.map((status) =>
      get<Page<Task>>("/tasks/search", {
        search,
        status,
        assignedToId: assignee,
        priority,
        size: 50,
      })
    )
  );
  const pageOf = (status: TaskStatus) => pages[TASK_STATUSES.indexOf(status)];
  return toBoard(
    (status) => pageOf(status).content,
    (status) => pageOf(status).totalElements
  );
};

const loadBoard = async ({ assignee, priority }: TaskFilters) => {
  const { columns, totals } = await get<Dto<"TaskBoardResponse">>(
    "/tasks/board",
    { assigneeId: assignee, priority }
  );
  return toBoard(
    (status) => (columns?.[status] ?? []) as Task[],
    (status) => totals?.[status] ?? 0
  );
};

export const useTaskBoard = (filters: TaskFilters, enabled: boolean) =>
  useQuery({
    queryKey: [...taskKeys.boards(), filters],
    queryFn: () => (filters.search ? searchBoard(filters) : loadBoard(filters)),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useTasks = (
  { assignee, ...query }: TaskFilters & { page: number; status?: string },
  enabled: boolean
) =>
  useQuery({
    queryKey: [...taskKeys.all, "list", assignee, query],
    queryFn: () =>
      get<Page<Task>>("/tasks/search", { ...query, assignedToId: assignee }),
    placeholderData: keepPreviousData,
    enabled,
  });

/** One task, with what this user may do with it */
export const useTask = (id: number) =>
  useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => get<Task>(`/tasks/${id}`),
  });

/** Leaving the assignee out of an update keeps them; this removes them. */
const unassign = (id: number) => api.delete(`/tasks/${id}/assignee`);

/** Creates a task, or updates the one with the given id. */
export function useSaveTask(id?: number) {
  const refresh = useRefreshDeals(); // the dashboards count tasks
  return useMutation({
    mutationFn: async ({
      assigneeId,
      ...body
    }: Record<string, unknown> & { assigneeId?: number | null }) => {
      const request = { ...body, assigneeId: assigneeId ?? undefined };
      const task = unwrap(
        id
          ? await api.put<ApiResponse<Task>>(`/tasks/${id}`, request)
          : await api.post<ApiResponse<Task>>("/tasks", request)
      );
      if (id && assigneeId === null) await unassign(id);
      return task;
    },
    onSuccess: () => {
      toast.success(id ? "Changes saved" : "Task added");
      return refresh();
    },
  });
}

/** Moves the card at once, and back again when the API refuses. */
export function useMoveTask() {
  const client = useQueryClient();
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) =>
      api.put(`/tasks/${id}/status`, { status }),
    onMutate: async ({ id, status }) => {
      const boards = { queryKey: taskKeys.boards() };
      await client.cancelQueries(boards);
      const before = client.getQueriesData<TaskBoard>(boards);
      client.setQueriesData<TaskBoard>(
        boards,
        (board) => board && moveOnBoard(board, id, status)
      );
      return before;
    },
    onError: (error, _, before) => {
      before?.forEach(([key, board]) => client.setQueryData(key, board));
      toastApiError(error, "Could not move the task");
    },
    onSettled: () => refresh(),
  });
}

/** Without an employee the task becomes unassigned. */
export function useAssignTask(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: async (employee: EmployeeOption | null) => {
      if (employee)
        await api.put(`/tasks/${id}/assign`, { employeeId: employee.id });
      else await unassign(id);
    },
    onSuccess: (_, employee) => {
      toast.success(
        employee ? `Assigned to ${employee.name}` : "Task unassigned"
      );
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not assign the task"),
  });
}

export function useDeleteTask(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: () => api.delete(`/tasks/${id}`),
    onSuccess: () => {
      toast.success("Task deleted");
      return refresh(taskKeys.detail(id));
    },
    onError: (error) => toastApiError(error, "Could not delete the task"),
  });
}
