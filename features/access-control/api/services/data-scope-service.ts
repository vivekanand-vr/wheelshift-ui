import { api, unwrap } from "@/lib/api";
import type { ApiResponse } from "@/types";
import { EmployeeDataScope, DataScopeRequest } from "../../types";

export const dataScopeService = {
  /**
   * Get data scopes by employee ID
   * GET /api/v1/rbac/employees/{employeeId}/scopes
   */
  getDataScopesByEmployee: async (
    employeeId: string
  ): Promise<EmployeeDataScope[]> => {
    return unwrap(
      await api.get<ApiResponse<EmployeeDataScope[]>>(
        `/rbac/employees/${employeeId}/scopes`
      )
    );
  },

  /**
   * Create data scope for employee
   * POST /api/v1/rbac/employees/{employeeId}/scopes
   */
  createDataScope: async (
    employeeId: string,
    data: DataScopeRequest
  ): Promise<EmployeeDataScope> => {
    return unwrap(
      await api.post<ApiResponse<EmployeeDataScope>>(
        `/rbac/employees/${employeeId}/scopes`,
        data
      )
    );
  },

  /**
   * Update data scope
   * PUT /api/v1/rbac/employees/scopes/{scopeId}
   */
  updateDataScope: async (
    scopeId: string,
    data: Partial<DataScopeRequest>
  ): Promise<EmployeeDataScope> => {
    return unwrap(
      await api.put<ApiResponse<EmployeeDataScope>>(
        `/rbac/employees/scopes/${scopeId}`,
        data
      )
    );
  },

  /**
   * Delete data scope
   * DELETE /api/v1/rbac/employees/scopes/{scopeId}
   */
  deleteDataScope: async (scopeId: string): Promise<void> => {
    await api.delete(`/rbac/employees/scopes/${scopeId}`);
  },

  /**
   * Get data scope by ID
   * GET /api/v1/rbac/employees/scopes/{scopeId}
   */
  getDataScopeById: async (scopeId: string): Promise<EmployeeDataScope> => {
    return unwrap(
      await api.get<ApiResponse<EmployeeDataScope>>(
        `/rbac/employees/scopes/${scopeId}`
      )
    );
  },
};
