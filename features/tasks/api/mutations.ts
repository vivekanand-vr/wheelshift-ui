import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api";
import { tasksApi } from "./services";
import type { CreateTaskInput, TaskStatus, UpdateTaskInput } from "../types";

// Create Task Mutation
export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskInput) => tasksApi.createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully");
    },
    onError: (error) => toastApiError(error, "Failed to create task"),
  });
}

// Update Task Mutation
export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      unassign,
      ...data
    }: UpdateTaskInput & { unassign?: boolean }) => {
      const task = await tasksApi.updateTask(data);
      if (unassign) await tasksApi.unassignTask(data.id);
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task updated successfully");
    },
    onError: (error) => toastApiError(error, "Failed to update task"),
  });
}

// Delete Task Mutation
export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => tasksApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted successfully");
    },
    onError: (error) => toastApiError(error, "Failed to delete task"),
  });
}

// Assign Task Mutation
export function useAssignTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      employeeId,
    }: {
      taskId: number;
      employeeId: number;
    }) => tasksApi.assignTask(taskId, employeeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task assigned successfully");
    },
    onError: (error) => toastApiError(error, "Failed to assign task"),
  });
}

// Update Task Status Mutation
export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: TaskStatus }) =>
      tasksApi.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task status updated successfully");
    },
    onError: (error) => toastApiError(error, "Failed to update task status"),
  });
}
