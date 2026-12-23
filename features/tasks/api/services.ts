import { api, unwrap } from "@/lib/api";
import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilters,
  TaskStatus,
  PaginatedResponse,
} from "../types";
import type { ApiResponse, Employee, EmployeeLookup } from "@/types";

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

    const response = await api.get<ApiResponse<PaginatedResponse<Task>>>(
      `/tasks?${params.toString()}`
    );

    // Extract content array from paginated response and add order field if missing
    const tasks = unwrap(response).content || [];
    return tasks.map((task, index) => ({
      ...task,
      order: task.order ?? index,
    }));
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

    const response = await api.get<ApiResponse<PaginatedResponse<Task>>>(
      `/tasks/search?${params.toString()}`
    );

    // Extract content array from paginated response and add order field if missing
    const tasks = unwrap(response).content || [];
    return tasks.map((task, index) => ({
      ...task,
      order: task.order ?? index,
    }));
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

    const response = await api.get<ApiResponse<PaginatedResponse<Task>>>(
      `/tasks/employee/${employeeId}?${params.toString()}`
    );

    // Extract content array from paginated response and add order field if missing
    const tasks = unwrap(response).content || [];
    return tasks.map((task, index) => ({
      ...task,
      order: task.order ?? index,
    }));
  },

  // Get single task by ID
  getTask: async (id: string): Promise<Task> => {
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
  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  // Assign task to employee
  assignTask: async (taskId: string, employeeId: string): Promise<void> => {
    await api.put(`/tasks/${taskId}/assign`, {
      employeeId: Number(employeeId),
    });
  },

  // Unassign task (leaving assigneeId out of an update keeps the assignee)
  unassignTask: async (taskId: string): Promise<void> => {
    await api.delete(`/tasks/${taskId}/assignee`);
  },

  // Update task status
  updateTaskStatus: async (
    taskId: string,
    status: TaskStatus
  ): Promise<void> => {
    await api.put(`/tasks/${taskId}/status`, { status });
  },
};

// Employees API Services
export const employeesApi = {
  // Active employees for the assign dialog. GET /employees is admin only.
  lookupEmployees: async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PaginatedResponse<EmployeeLookup>> => {
    const queryParams = new URLSearchParams({ status: "ACTIVE" });
    // API uses 0-indexed pages, so subtract 1 from the UI page number
    if (params?.page) queryParams.append("page", (params.page - 1).toString());
    // API uses 'size' parameter instead of 'pageSize'
    if (params?.pageSize)
      queryParams.append("size", params.pageSize.toString());
    if (params?.search) queryParams.append("q", params.search);

    const response = await api.get<
      ApiResponse<PaginatedResponse<EmployeeLookup>>
    >(`/employees/lookup?${queryParams.toString()}`);
    return unwrap(response);
  },

  // Get single employee
  getEmployee: async (id: string): Promise<Employee> => {
    const response = await api.get<ApiResponse<Employee>>(`/employees/${id}`);
    return unwrap(response);
  },
};

// Legacy export for backwards compatibility
export const taskService = tasksApi;
