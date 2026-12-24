"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useRefreshDeals } from "@/hooks/useRefreshDeals";
import { api, unwrap } from "@/lib/api";
import { canOpen } from "@/lib/constants/navigation";
import { useAppSelector } from "@/lib/redux/store";
import type { ApiResponse, DtoWith } from "@/types";
import { useMarkRead } from "./api";
import type { LiveNotification } from "./types";
import { recordPath, retryDelay, titleOf } from "./utils";

/** Address of a record, if there is one and the user may open it */
export function useRecordHref() {
  const held = useAppSelector((state) => state.auth.user?.permissions);
  return useCallback(
    (entityType?: string, id?: number | string) => {
      const path = recordPath(entityType, id);
      return path && canOpen(path.split("?")[0], held) ? path : undefined;
    },
    [held]
  );
}

/**
 * Shows notifications as they come and reloads what is on screen. Mount it
 * once. A ticket opens one connection only, so each try asks for a new one.
 */
export function useLiveNotifications() {
  const router = useRouter();
  const hrefOf = useRecordHref();
  const { mutate: markRead } = useMarkRead();
  const refresh = useRefreshDeals();

  const show = (item: LiveNotification) => {
    void refresh(); // the record it is about has changed too
    const href = hrefOf(item.entityType, item.entityId);
    toast(titleOf(item), {
      id: `notification-${item.jobId}`,
      description: item.message,
      duration: 10_000,
      action: href && {
        label: "Open",
        onClick: () => {
          markRead(item.jobId);
          router.push(href);
        },
      },
    });
  };
  // The connection stays open while these change
  const handlers = useRef({ show, refresh });
  useEffect(() => {
    handlers.current = { show, refresh };
  });

  useEffect(() => {
    let source: EventSource | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let attempt = 0;
    let wasConnected = false;

    const disconnect = () => {
      attempt++; // an answer still on its way is too late
      clearTimeout(timer);
      source?.close();
      source = undefined;
    };

    const retry = () => {
      disconnect();
      timer = setTimeout(connect, retryDelay(failures++));
    };

    const connect = async () => {
      disconnect();
      const current = attempt;
      try {
        const { ticket } = unwrap(
          await api.post<ApiResponse<DtoWith<"SseTicketResponse", "ticket">>>(
            "/notifications/stream-ticket"
          )
        );
        if (current !== attempt) return;
        source = new EventSource(
          `${api.defaults.baseURL}/notifications/stream/me?ticket=${encodeURIComponent(ticket)}`
        );
        source.addEventListener("connected", () => {
          failures = 0;
          // Something may have come while there was no connection
          if (wasConnected) void handlers.current.refresh();
          wasConnected = true;
        });
        source.addEventListener("notification", ({ data }) =>
          handlers.current.show(JSON.parse(data) as LiveNotification)
        );
        source.onerror = retry;
      } catch {
        if (current === attempt) retry();
      }
    };

    // Browsers allow few connections to one server, so a tab in the
    // background gives its own back
    const onVisibility = () => {
      if (document.hidden) disconnect();
      else void connect();
    };

    if (!document.hidden) void connect();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      disconnect();
    };
  }, []);
}
