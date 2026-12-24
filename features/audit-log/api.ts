import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";

export type AuditEntry = DtoWith<"AuditLogResponse", "id" | "action">;
export type AuditCategory = NonNullable<AuditEntry["category"]>;

/** Newest first; the API offers no other order. */
export const useAuditLog = (query: object) =>
  useQuery({
    queryKey: ["audit-log", query],
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<Page<AuditEntry>>>("/audit-logs", {
          params: query,
        })
      ),
    placeholderData: keepPreviousData,
    // Every action of anybody adds a line, so older answers are of no use
    staleTime: 0,
  });
