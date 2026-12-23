import type { ApiResponse, Employee, Page } from "@/types";
import { api, unwrap } from "@/lib/api";
import type { Role } from "../../types";

/** Request parameters of the employee list, as `useListParams` makes them */
export interface EmployeeListParams {
  search?: string;
  page: number;
  size: number;
  sort?: string;
}

export const employeeRoleService = {
  /**
   * Get employee's roles
   */
  getEmployeeRoles: async (employeeId: number): Promise<Role[]> => {
    return unwrap(
      await api.get<ApiResponse<Role[]>>(`/rbac/employees/${employeeId}/roles`)
    );
  },

  /**
   * Assign role to employee
   */
  assignRoleToEmployee: async (
    employeeId: number,
    roleId: number
  ): Promise<void> => {
    await api.post(`/rbac/employees/${employeeId}/roles/${roleId}`);
  },

  /**
   * Remove role from employee
   */
  removeRoleFromEmployee: async (
    employeeId: number,
    roleId: number
  ): Promise<void> => {
    await api.delete(`/rbac/employees/${employeeId}/roles/${roleId}`);
  },

  /**
   * One page of employees
   * GET /api/v1/employees
   */
  getEmployees: async (params: EmployeeListParams): Promise<Page<Employee>> =>
    unwrap(
      await api.get<ApiResponse<Page<Employee>>>("/employees", { params })
    ),
};
