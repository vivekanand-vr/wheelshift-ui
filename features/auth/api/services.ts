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

  /** Signs out every device of the user, this one included. */
  logoutAll: () => api.post("/auth/logout-all"),

  /** Answers the same whether or not the address is known. */
  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }),

  /** Sets the password with the token of a reset or an invitation. */
  resetPassword: (token: string, newPassword: string) =>
    api.post("/auth/reset-password", { token, newPassword }),

  /** Signs out the other devices; this one goes on with a new token. */
  changePassword: async (currentPassword: string, newPassword: string) => {
    const { accessToken } = unwrap(
      await api.put<ApiResponse<LoginResponse>>("/auth/me/password", {
        currentPassword,
        newPassword,
      })
    );
    setAccessToken(accessToken);
  },

  /**
   * Get current authenticated user
   * @returns Current user data
   */
  getCurrentUser: async (): Promise<User> => {
    return unwrap(await api.get<ApiResponse<User>>("/auth/me"));
  },
};
