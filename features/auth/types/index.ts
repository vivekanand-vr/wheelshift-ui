import type { DtoWith } from "@/types";

// API Types
/** The signed-in employee. The access token is kept out of it. */
export type User = Omit<
  DtoWith<
    "AuthResponse",
    "employeeId" | "email" | "name" | "roles" | "permissions"
  >,
  "accessToken" | "tokenType"
>;

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export type LoginResponse = User & { accessToken: string };

// Component Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginFeatureProps {
  onSuccess?: () => void;
}
