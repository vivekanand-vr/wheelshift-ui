import { api, unwrap } from "@/lib/api";
import type { ApiResponse } from "@/types";
import { Permission } from "../../types";

/**
 * Permissions are defined by the backend; the API is read-only.
 */
export const permissionService = {
  /**
   * Get all permissions
   */
  getAllPermissions: async (): Promise<Permission[]> => {
    return unwrap(
      await api.get<ApiResponse<Permission[]>>(`/rbac/permissions`)
    );
  },

  /**
   * Get permission by ID
   */
  getPermissionById: async (permissionId: number): Promise<Permission> => {
    return unwrap(
      await api.get<ApiResponse<Permission>>(
        `/rbac/permissions/${permissionId}`
      )
    );
  },

  /**
   * Get all permissions for a specific employee (both custom and role-based)
   * GET /api/v1/rbac/permissions/employee/{employeeId}
   */
  getEmployeeAllPermissions: async (
    employeeId: number
  ): Promise<Permission[]> => {
    return unwrap(
      await api.get<ApiResponse<Permission[]>>(
        `/rbac/permissions/employee/${employeeId}`
      )
    );
  },
};
