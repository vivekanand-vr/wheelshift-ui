"use client";

import { useState, useEffect } from "react";
import { Filter } from "lucide-react";
import type {
  TaskFilters,
  TaskStatus,
  TaskPriority,
} from "@/features/tasks/types";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_DISPLAY,
  TASK_STATUSES,
  TASK_STATUS_DISPLAY,
} from "../constants";
import { EmployeePicker, type EmployeeOption } from "@/components/pickers";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface TaskFiltersModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: TaskFilters) => void;
  currentFilters?: TaskFilters;
  currentUserId?: string;
  showMyTasksOnly?: boolean;
}

export function TaskFiltersModal({
  open,
  onClose,
  onApply,
  currentFilters,
  currentUserId,
  showMyTasksOnly = false,
}: TaskFiltersModalProps) {
  const [filters, setFilters] = useState<TaskFilters>(
    currentFilters ||
      (showMyTasksOnly && currentUserId ? { assignedToId: currentUserId } : {})
  );
  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeeOption | null>(null);

  // Sync local state with external currentFilters when modal opens
  useEffect(() => {
    if (open) {
      const newFilters =
        currentFilters ||
        (showMyTasksOnly && currentUserId
          ? { assignedToId: currentUserId }
          : {});

      // Only update if filters actually changed
      if (JSON.stringify(newFilters) !== JSON.stringify(filters)) {
        setFilters(newFilters);
      }

      // Reset selected employee when filters are cleared
      if (!currentFilters?.assignedToId && selectedEmployee) {
        setSelectedEmployee(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentFilters, showMyTasksOnly, currentUserId]);

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleClear = () => {
    setFilters({});
    setSelectedEmployee(null);
  };

  const handleEmployeeChange = (employee: EmployeeOption | null) => {
    setSelectedEmployee(employee);
    setFilters({
      ...filters,
      assignedToId: employee ? String(employee.id) : undefined,
    });
  };

  const activeFiltersCount = Object.keys(filters).filter(
    (key) => filters[key as keyof TaskFilters] !== undefined
  ).length;

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Advanced Filters
            </DialogTitle>
            <DialogDescription>
              Apply filters to narrow down your task list
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount} active
                </Badge>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Assigned To */}
            <div className="flex items-center gap-4">
              <Label htmlFor="assignee-filter" className="min-w-25">
                Assigned To
              </Label>
              <div className="flex-1">
                <EmployeePicker
                  id="assignee-filter"
                  placeholder="Anyone"
                  value={
                    showMyTasksOnly
                      ? { id: Number(currentUserId), name: "My tasks" }
                      : selectedEmployee
                  }
                  onChange={handleEmployeeChange}
                  disabled={showMyTasksOnly}
                />
              </div>
            </div>

            {/* Status and Priority */}
            <div className="grid grid-cols-2 gap-4">
              {/* Status */}
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={(filters.status as string) || "all"}
                  onValueChange={(value) =>
                    setFilters({
                      ...filters,
                      status:
                        value === "all" ? undefined : (value as TaskStatus),
                    })
                  }
                >
                  <SelectTrigger id="status" className="mt-1.5 w-full">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {TASK_STATUSES.map((option) => (
                      <SelectItem key={option} value={option}>
                        {TASK_STATUS_DISPLAY[option].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Priority */}
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={(filters.priority as string) || "all"}
                  onValueChange={(value) =>
                    setFilters({
                      ...filters,
                      priority:
                        value === "all" ? undefined : (value as TaskPriority),
                    })
                  }
                >
                  <SelectTrigger id="priority" className="mt-1.5 w-full">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    {TASK_PRIORITIES.map((option) => (
                      <SelectItem key={option} value={option}>
                        {TASK_PRIORITY_DISPLAY[option].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={filters.startDate || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      startDate: e.target.value || undefined,
                    })
                  }
                  className="mt-1.5 scheme-dark dark:scheme-dark"
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={filters.endDate || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      endDate: e.target.value || undefined,
                    })
                  }
                  className="mt-1.5 scheme-dark dark:scheme-dark"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between border-t border-neutral-200 pt-6 dark:border-neutral-700">
            <Button type="button" variant="outline" onClick={handleClear}>
              Clear All
            </Button>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleApply}>
                Apply Filters
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
