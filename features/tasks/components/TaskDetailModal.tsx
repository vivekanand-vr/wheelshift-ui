"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { X, User, Save, Trash2 } from "lucide-react";
import type { Task, SaveTaskInput } from "@/features/tasks/types";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_DISPLAY,
  TASK_STATUSES,
  TASK_STATUS_DISPLAY,
} from "../constants";
import type { EmployeeLookup } from "@/types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { AssignEmployeeModal } from "./AssignEmployeeModal";
import { Typography } from "@/components/ui/typography";

const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(128, "Title must be at most 128 characters"),
  description: z.string().max(2000),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z.string().optional(),
  tags: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskDetailModalProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  onSave: (data: SaveTaskInput) => void;
  onDelete?: (id: string) => void;
  isLoading?: boolean;
}

export function TaskDetailModal({
  open,
  onClose,
  task,
  onSave,
  onDelete,
  isLoading = false,
}: TaskDetailModalProps) {
  const [assignedEmployee, setAssignedEmployee] = useState<
    EmployeeLookup | undefined
  >(undefined);
  const [explicitlyUnassigned, setExplicitlyUnassigned] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const initialDueDate = task?.dueDate
    ? format(new Date(task.dueDate), "yyyy-MM-dd")
    : "";

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      status: task?.status || "TODO",
      priority: task?.priority || "MEDIUM",
      dueDate: initialDueDate,
      tags: task?.tags?.join(", ") || "",
    },
  });

  // Reset form when task changes or modal opens
  useEffect(() => {
    if (open) {
      form.reset({
        title: task?.title || "",
        description: task?.description || "",
        status: task?.status || "TODO",
        priority: task?.priority || "MEDIUM",
        dueDate: initialDueDate,
        tags: task?.tags?.join(", ") || "",
      });
      setAssignedEmployee(undefined);
      setExplicitlyUnassigned(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task]);

  const handleSubmit = (values: TaskFormValues) => {
    const tagsArray = values.tags
      ? values.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    // Due at the end of the chosen day, in UTC as the API expects. Sent only when
    // changed: the API refuses past dates, and overdue tasks must stay editable.
    const dueDate =
      values.dueDate && values.dueDate !== initialDueDate
        ? new Date(`${values.dueDate}T23:59:59`).toISOString().slice(0, 19)
        : undefined;

    onSave({
      id: task?.id,
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      dueDate,
      assigneeId: explicitlyUnassigned
        ? undefined
        : assignedEmployee?.id
          ? String(assignedEmployee.id)
          : task?.assigneeId
            ? String(task.assigneeId)
            : undefined,
      unassign: explicitlyUnassigned && !!task?.assigneeId,
      tags: tagsArray,
    });
  };

  const handleAssignEmployee = (employee: EmployeeLookup) => {
    setAssignedEmployee(employee);
    setExplicitlyUnassigned(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
            <DialogDescription className="sr-only">
              {task
                ? "Change the details of this task"
                : "Enter the task details"}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Task title..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the task..."
                        className="min-h-25"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status and Priority */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TASK_STATUSES.map((option) => (
                            <SelectItem key={option} value={option}>
                              {TASK_STATUS_DISPLAY[option].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TASK_PRIORITIES.map((option) => (
                            <SelectItem key={option} value={option}>
                              {TASK_PRIORITY_DISPLAY[option].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Assigned To and Due Date */}
              <div className="grid grid-cols-2 gap-4">
                {/* Assigned To */}
                <div>
                  <FormLabel>Assigned To</FormLabel>
                  <div className="mt-2">
                    {(assignedEmployee ||
                      (task?.assigneeId && task?.assigneeName)) &&
                    !explicitlyUnassigned ? (
                      <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <div className="bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 flex h-full w-full items-center justify-center text-sm font-medium">
                              {(
                                assignedEmployee?.name ||
                                task?.assigneeName ||
                                ""
                              )
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </div>
                          </Avatar>
                          <div>
                            <Typography className="font-medium text-neutral-900 dark:text-neutral-100">
                              {assignedEmployee?.name || task?.assigneeName}
                            </Typography>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setAssignedEmployee(undefined);
                            setExplicitlyUnassigned(true);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowAssignModal(true)}
                      >
                        <User className="mr-2 h-4 w-4" />
                        Assign Employee
                      </Button>
                    )}
                  </div>
                </div>

                {/* Due Date */}
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Due Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          className="scheme-dark dark:scheme-dark"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Tags */}
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="frontend, bug-fix, urgent (comma separated)"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-neutral-200 pt-4 dark:border-neutral-700">
                <div>
                  {task && onDelete && (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => onDelete(task.id)}
                      disabled={isLoading}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    <Save className="mr-2 h-4 w-4" />
                    {task ? "Update" : "Create"} Task
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AssignEmployeeModal
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        onSelect={handleAssignEmployee}
        currentAssigneeId={
          assignedEmployee?.id
            ? String(assignedEmployee.id)
            : task?.assigneeId
              ? String(task.assigneeId)
              : undefined
        }
      />
    </>
  );
}
