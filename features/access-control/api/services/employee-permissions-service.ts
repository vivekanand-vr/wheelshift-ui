import { api, unwrap } from "@/lib/api";
import type { ApiResponse } from "@/types";
import { EmployeePermission, EmployeePermissionRequest } from "../../types";

export const employeePermissionService = {
  /**
   * Get employee's custom permissions
   * GET /api/v1/rbac/employee-permissions/employees/{employeeId}
   */
  getEmployeeCustomPermissions: async (
    employeeId: number
  ): Promise<EmployeePermission[]> => {
    return unwrap(
      await api.get<ApiResponse<EmployeePermission[]>>(
        `/rbac/employee-permissions/employees/${employeeId}`
      )
    );
  },

  /**
   * Assign custom permission to employee
   * POST /api/v1/rbac/employee-permissions/employees/{employeeId}
   */
  assignPermissionToEmployee: async (
    employeeId: number,
    data: EmployeePermissionRequest
  ): Promise<EmployeePermission> => {
    return unwrap(
      await api.post<ApiResponse<EmployeePermission>>(
        `/rbac/employee-permissions/employees/${employeeId}`,
        data
      )
    );
  },

  /**
   * Remove custom permission from employee
   * DELETE /api/v1/rbac/employee-permissions/employees/{employeeId}/permissions/{permissionId}
   */
  removePermissionFromEmployee: async (
    employeeId: number,
    permissionId: number
  ): Promise<void> => {
    await api.delete(
      `/rbac/employee-permissions/employees/${employeeId}/permissions/${permissionId}`
    );
  },

  /**
   * Remove all custom permissions from employee
   * DELETE /api/v1/rbac/employee-permissions/employees/{employeeId}
   */
  removeAllCustomPermissions: async (employeeId: number): Promise<void> => {
    await api.delete(`/rbac/employee-permissions/employees/${employeeId}`);
  },

  /**
   * Get employee permission by ID
   * GET /api/v1/rbac/employee-permissions/{id}
   */
  getEmployeePermissionById: async (
    id: number
  ): Promise<EmployeePermission> => {
    return unwrap(
      await api.get<ApiResponse<EmployeePermission>>(
        `/rbac/employee-permissions/${id}`
      )
    );
  },
};
