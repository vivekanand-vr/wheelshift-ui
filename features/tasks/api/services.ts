import { api, unwrap } from "@/lib/api";
import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilters,
  TaskStatus,
} from "../types";
import type { ApiResponse, Page } from "@/types";

// Tasks API Services
export const tasksApi = {
  // Get all tasks with pagination and search
  getTasks: async (
    search?: string,
    page: number = 0,
    size: number = 20
  ): Promise<Task[]> => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    params.append("page", page.toString());
    params.append("size", size.toString());

    const response = await api.get<ApiResponse<Page<Task>>>(
      `/tasks?${params.toString()}`
    );

    return unwrap(response).content;
  },

  // Advanced search tasks with multiple filters
  searchTasks: async (
    filters?: TaskFilters,
    search?: string,
    page: number = 0,
    size: number = 20
  ): Promise<Task[]> => {
    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (filters?.assignedToId)
      params.append("assignedToId", filters.assignedToId);
    if (filters?.status) params.append("status", filters.status as string);
    if (filters?.priority)
      params.append("priority", filters.priority as string);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    params.append("page", page.toString());
    params.append("size", size.toString());

    const response = await api.get<ApiResponse<Page<Task>>>(
      `/tasks/search?${params.toString()}`
    );

    return unwrap(response).content;
  },

  // Get tasks by employee (logged-in user)
  getTasksByEmployee: async (
    employeeId: string,
    search?: string,
    page: number = 0,
    size: number = 20
  ): Promise<Task[]> => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    params.append("page", page.toString());
    params.append("size", size.toString());

    const response = await api.get<ApiResponse<Page<Task>>>(
      `/tasks/employee/${employeeId}?${params.toString()}`
    );

    return unwrap(response).content;
  },

  // Get single task by ID
  getTask: async (id: number): Promise<Task> => {
    const response = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
    return unwrap(response);
  },

  // Create new task
  createTask: async (data: CreateTaskInput): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>("/tasks", data);
    return unwrap(response);
  },

  // Update existing task
  updateTask: async (data: UpdateTaskInput): Promise<Task> => {
    const { id, ...updateData } = data;
    const response = await api.put<ApiResponse<Task>>(
      `/tasks/${id}`,
      updateData
    );
    return unwrap(response);
  },

  // Delete task
  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  // Assign task to employee
  assignTask: async (taskId: number, employeeId: number): Promise<void> => {
    await api.put(`/tasks/${taskId}/assign`, { employeeId });
  },

  // Unassign task (leaving assigneeId out of an update keeps the assignee)
  unassignTask: async (taskId: number): Promise<void> => {
    await api.delete(`/tasks/${taskId}/assignee`);
  },

  // Update task status
  updateTaskStatus: async (
    taskId: number,
    status: TaskStatus
  ): Promise<void> => {
    await api.put(`/tasks/${taskId}/status`, { status });
  },
};

// Legacy export for backwards compatibility
export const taskService = tasksApi;
