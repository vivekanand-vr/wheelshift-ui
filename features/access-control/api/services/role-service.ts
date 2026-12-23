import { api, unwrap } from "@/lib/api";
import type { ApiResponse } from "@/types";
import { Role } from "../../types";

/**
 * Roles are defined by the backend; the API is read-only.
 */
export const roleService = {
  /**
   * Get all roles
   */
  getAllRoles: async (): Promise<Role[]> => {
    return unwrap(await api.get<ApiResponse<Role[]>>(`/rbac/roles`));
  },

  /**
   * Get role by ID
   */
  getRoleById: async (roleId: number): Promise<Role> => {
    return unwrap(await api.get<ApiResponse<Role>>(`/rbac/roles/${roleId}`));
  },
};
