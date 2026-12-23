import { api, removeAccessToken, setAccessToken, unwrap } from "@/lib/api";
import type { LoginCredentials, LoginResponse, User } from "../types";
import type { UserRole } from "@/types";
import type { ApiResponse } from "@/types";

/**
 * Auth Services - Pure API call functions using Axios
 * Pattern: Hooks → Queries/Mutations → Services (API)
 *
 * These functions should only handle HTTP requests and responses.
 * No business logic, state management, or side effects should be here.
 */

// Map backend roles to frontend roles
const mapRole = (roles: string[]): UserRole => {
  if (roles.includes("SUPER_ADMIN")) return "SUPER_ADMIN";
  if (roles.includes("ADMIN")) return "ADMIN";
  if (roles.includes("SALES")) return "SALES";
  if (roles.includes("INSPECTOR")) return "INSPECTOR";
  if (roles.includes("FINANCE")) return "FINANCE";
  if (roles.includes("STORE_MANAGER")) return "STORE_MANAGER";
  return "USER";
};

// Transform backend response to frontend User type
const transformUser = (response: LoginResponse): User => ({
  ...response,
  role: mapRole(response.roles),
});

/**
 * Auth API Services
 */
export const authApi = {
  /**
   * Login user with credentials
   * @param credentials - User email and password
   * @returns Authenticated user data with access token
   */
  login: async (credentials: LoginCredentials): Promise<User> => {
    const session = unwrap(
      await api.post<ApiResponse<LoginResponse>>("/auth/login", credentials)
    );

    // Store JWT access token
    setAccessToken(session.accessToken);

    return transformUser(session);
  },

  /**
   * Logout current user
   * Clears JWT token
   */
  logout: async (): Promise<void> => {
    await api.post("/auth/logout");

    // Remove JWT access token
    removeAccessToken();
  },

  /**
   * Get current authenticated user
   * @returns Current user data
   */
  getCurrentUser: async (): Promise<User> => {
    return transformUser(
      unwrap(await api.get<ApiResponse<LoginResponse>>("/auth/me"))
    );
  },
};
