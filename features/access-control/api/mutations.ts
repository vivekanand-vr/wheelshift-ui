/**
 * React Query Mutations for Access Control
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api";
import {
  employeePermissionService,
  dataScopeService,
  resourceACLService,
} from "./services";
import { accessControlKeys } from "./queries";
import type {
  DataScopeRequest,
  ResourceACLRequest,
  EmployeePermissionRequest,
  ResourceType,
} from "../types";

// ============================================================================
// EMPLOYEE CUSTOM PERMISSION MUTATIONS
// ============================================================================

export const useAssignPermissionToEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      data,
    }: {
      employeeId: number;
      data: EmployeePermissionRequest;
    }) =>
      employeePermissionService.assignPermissionToEmployee(employeeId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeCustomPermissions(
          variables.employeeId
        ),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeAllPermissions(
          variables.employeeId
        ),
      });
      toast.success("Permission assigned to employee");
    },
    onError: (error) => toastApiError(error, "Failed to assign permission"),
  });
};

export const useRemovePermissionFromEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      permissionId,
    }: {
      employeeId: number;
      permissionId: number;
    }) =>
      employeePermissionService.removePermissionFromEmployee(
        employeeId,
        permissionId
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeCustomPermissions(
          variables.employeeId
        ),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeAllPermissions(
          variables.employeeId
        ),
      });
      toast.success("Permission removed from employee");
    },
    onError: (error) => toastApiError(error, "Failed to remove permission"),
  });
};

export const useRemoveAllCustomPermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: number) =>
      employeePermissionService.removeAllCustomPermissions(employeeId),
    onSuccess: (_, employeeId) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeCustomPermissions(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.employeeAllPermissions(employeeId),
      });
      toast.success("All custom permissions removed");
    },
    onError: (error) => toastApiError(error, "Failed to remove permissions"),
  });
};

// ============================================================================
// DATA SCOPE MUTATIONS (failures are shown by the calling hook, in ErrorDialog)
// ============================================================================

export const useCreateDataScope = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      data,
    }: {
      employeeId: number;
      data: DataScopeRequest;
    }) => dataScopeService.createDataScope(String(employeeId), data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.dataScopes(),
      });
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.dataScopesByEmployee(variables.employeeId),
      });
      toast.success("Data scope created successfully");
    },
  });
};

export const useUpdateDataScope = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      scopeId,
      data,
    }: {
      scopeId: number | string;
      data: DataScopeRequest;
      employeeId?: number;
    }) => dataScopeService.updateDataScope(String(scopeId), data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.dataScopes(),
      });
      toast.success("Data scope updated successfully");
      if (variables.employeeId) {
        queryClient.invalidateQueries({
          queryKey: accessControlKeys.dataScopesByEmployee(
            variables.employeeId
          ),
        });
      }
    },
  });
};

export const useDeleteDataScope = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ scopeId }: { scopeId: number | string }) =>
      dataScopeService.deleteDataScope(String(scopeId)),
    onSuccess: (_) => {
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.dataScopes(),
      });
      toast.success("Data scope deleted successfully");
    },
  });
};

// ============================================================================
// RESOURCE ACL MUTATIONS (failures are shown by useACLManagement, in ErrorDialog)
// ============================================================================

export const useCreateResourceACL = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      resourceType,
      resourceId,
      data,
    }: {
      resourceType: ResourceType;
      resourceId: number;
      data: ResourceACLRequest;
    }) =>
      resourceACLService.grantResourceAccess(resourceType, resourceId, data),
    onSuccess: (_, variables) => {
      // Invalidate the specific resource query
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.resourceACLs(
          variables.resourceType,
          variables.resourceId
        ),
      });
      toast.success("Access control entry created successfully");
    },
  });
};

export const useDeleteResourceACL = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      aclId,
    }: {
      aclId: number;
      resourceType: ResourceType;
      resourceId: number;
    }) => resourceACLService.revokeResourceAccess(aclId),
    onSuccess: (_, variables) => {
      // Invalidate the specific resource query
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.resourceACLs(
          variables.resourceType,
          variables.resourceId
        ),
      });
      toast.success("Access control entry deleted successfully");
    },
  });
};

export const useRevokeAllResourceACLs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      resourceType,
      resourceId,
    }: {
      resourceType: ResourceType;
      resourceId: number;
    }) => resourceACLService.revokeAllResourceAccess(resourceType, resourceId),
    onSuccess: (_, variables) => {
      // Invalidate the specific resource query
      queryClient.invalidateQueries({
        queryKey: accessControlKeys.resourceACLs(
          variables.resourceType,
          variables.resourceId
        ),
      });
      toast.success("All access control entries removed successfully");
    },
  });
};
