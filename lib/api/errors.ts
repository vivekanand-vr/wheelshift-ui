import axios from "axios";
import { toast } from "sonner";
import type { ApiErrorResponse } from "@/types";

const NETWORK_ERROR_MESSAGE =
  "Could not reach the server. Check your connection and try again.";

/** Errors the axios interceptor has already shown to the user. */
const notifiedErrors = new WeakSet<object>();

export const markErrorNotified = (error: object): void => {
  notifiedErrors.add(error);
};

/**
 * The human-readable reason for a failed request.
 * API errors are not wrapped; the message is in `detail`, and validation
 * errors add one message per field in `errors`.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<Partial<ApiErrorResponse>>(error)) return fallback;
  if (!error.response) return NETWORK_ERROR_MESSAGE;

  const { detail, errors } = error.response.data ?? {};
  const fieldMessages = (errors ?? []).map((e) => e.message).filter(Boolean);
  if (fieldMessages.length > 0) return fieldMessages.join(". ");

  return detail || fallback;
}

/** Shows the reason in a toast, unless the interceptor already did. */
export function toastApiError(error: unknown, fallback: string): void {
  if (typeof error === "object" && error !== null && notifiedErrors.has(error))
    return;
  toast.error(getApiErrorMessage(error, fallback));
}

/** Status, business code and request id of a failed request. */
export function getApiErrorInfo(error: unknown) {
  const response = axios.isAxiosError<Partial<ApiErrorResponse>>(error)
    ? error.response
    : undefined;
  return {
    status: response?.status,
    code: response?.data?.code,
    fieldErrors: response?.data?.errors ?? [],
    requestId: response?.headers?.["x-request-id"] as string | undefined,
  };
}

/** Normalises any failure to the shape ErrorDialog shows. */
export function toApiErrorResponse(
  error: unknown,
  fallback: string
): ApiErrorResponse {
  const data = axios.isAxiosError<Partial<ApiErrorResponse>>(error)
    ? error.response?.data
    : undefined;

  return {
    type: data?.type || "about:blank",
    title: data?.title || "Something went wrong",
    status: data?.status || 0,
    detail: getApiErrorMessage(error, fallback),
    instance: data?.instance || "",
    code: data?.code || "",
    timestamp: data?.timestamp || new Date().toISOString(),
  };
}
