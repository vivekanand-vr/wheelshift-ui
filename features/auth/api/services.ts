import { api, removeAccessToken, setAccessToken, unwrap } from "@/lib/api";
import type { LoginCredentials, LoginResponse, User } from "../types";
import type { ApiResponse } from "@/types";

/**
 * Auth Services - Pure API call functions using Axios
 * Pattern: Hooks → Queries/Mutations → Services (API)
 *
 * These functions should only handle HTTP requests and responses.
 * No business logic, state management, or side effects should be here.
 */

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
    const { accessToken, ...user } = unwrap(
      await api.post<ApiResponse<LoginResponse>>("/auth/login", credentials)
    );

    // Store JWT access token
    setAccessToken(accessToken);

    return user;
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
    return unwrap(await api.get<ApiResponse<User>>("/auth/me"));
  },
};
