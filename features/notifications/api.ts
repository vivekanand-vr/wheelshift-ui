import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { ApiResponse } from "@/types";

export const notificationKeys = {
  all: ["notifications"] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

/** Unread notifications of the signed-in user, for the bell. */
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<number>>("/notifications/me/unread-count")
      ),
    refetchInterval: 60_000,
  });
}
