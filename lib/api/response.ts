import type { AxiosResponse } from "axios";
import type { ApiResponse } from "@/types";

/**
 * Every successful API response is wrapped: { success, message, data, timestamp }.
 * Services return the inner data, so unwrap here and nowhere else.
 */
export const unwrap = <T>(response: AxiosResponse<ApiResponse<T>>): T =>
  response.data.data;
