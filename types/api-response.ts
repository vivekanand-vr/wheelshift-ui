export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

/**
 * API Error Response Type
 * Standard error format returned by the backend
 */
export interface ApiErrorResponse {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  timestamp: string;
  errors?: ApiFieldError[]; // one per invalid field
}
