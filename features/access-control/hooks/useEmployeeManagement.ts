"use client";

/**
 * Employee Management Hook
 * Handles the selected employee and their roles
 */

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api";
import type { Employee } from "@/types";
import { accessControlKeys } from "../api/queries";
import { employeeRoleService } from "../api/services";
import type { Role } from "../types";

interface UseEmployeeManagementReturn {
  // Selected employee state
  selectedEmployee: Employee | null;
  setSelectedEmployee: (employee: Employee | null) => void;

  // Employee roles
  employeeRoles: Role[];
  employeeRolesLoading: boolean;
  fetchEmployeeRoles: (employeeId: number) => void;

  // Role assignment
  isAssigningRole: boolean;
  isRemovingRole: boolean;
  handleAssignRole: (employeeId: number, roleId: number) => Promise<void>;
  handleRemoveRole: (employeeId: number, roleId: number) => Promise<void>;
}

export function useEmployeeManagement(): UseEmployeeManagementReturn {
  const queryClient = useQueryClient();

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );

  // Fetch employee roles when selected
  const {
    data: employeeRoles = [],
    isLoading: employeeRolesLoading,
    refetch: fetchEmployeeRoles,
  } = useQuery({
    queryKey: ["employeeRoles", selectedEmployee?.id],
    queryFn: () =>
      selectedEmployee
        ? employeeRoleService.getEmployeeRoles(selectedEmployee.id)
        : Promise.resolve([]),
    enabled: !!selectedEmployee,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: ({
      employeeId,
      roleId,
    }: {
      employeeId: number;
      roleId: number;
    }) => employeeRoleService.assignRoleToEmployee(employeeId, roleId),
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({
        queryKey: ["employeeRoles", employeeId],
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employees(),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeAllPermissions(employeeId),
      });
      toast.success("Role assigned successfully");
    },
    onError: (error) => toastApiError(error, "Failed to assign role"),
  });

  // Remove role mutation
  const removeRoleMutation = useMutation({
    mutationFn: ({
      employeeId,
      roleId,
    }: {
      employeeId: number;
      roleId: number;
    }) => employeeRoleService.removeRoleFromEmployee(employeeId, roleId),
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({
        queryKey: ["employeeRoles", employeeId],
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employees(),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeAllPermissions(employeeId),
      });
      toast.success("Role removed successfully");
    },
    onError: (error) => toastApiError(error, "Failed to remove role"),
  });

  // Handle role assignment
  const handleAssignRole = async (employeeId: number, roleId: number) => {
    await assignRoleMutation.mutateAsync({ employeeId, roleId });
  };

  // Handle role removal
  const handleRemoveRole = async (employeeId: number, roleId: number) => {
    await removeRoleMutation.mutateAsync({ employeeId, roleId });
  };

  return {
    // Selected employee state
    selectedEmployee,
    setSelectedEmployee,

    // Employee roles
    employeeRoles,
    employeeRolesLoading,
    fetchEmployeeRoles: () => fetchEmployeeRoles(),

    // Role assignment
    isAssigningRole: assignRoleMutation.isPending,
    isRemovingRole: removeRoleMutation.isPending,
    handleAssignRole,
    handleRemoveRole,
  };
}
