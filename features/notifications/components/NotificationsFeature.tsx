"use client";

import Link from "next/link";
import { Bell, CheckCheck, Settings } from "lucide-react";
import {
  Container,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/common";
import { Pagination } from "@/components/data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useListParams } from "@/hooks/useListParams";
import { cn } from "@/lib/utils";
import { useMarkAllRead, useNotifications, useUnreadCount } from "../api";
import { groupByDay } from "../utils";
import { NotificationRow } from "./NotificationRow";

export function NotificationsFeature() {
  const { page, setPage } = useListParams([]);
  const { data, error, refetch, isPlaceholderData } = useNotifications({
    page,
    size: 20,
  });
  const { data: unread = 0 } = useUnreadCount();
  const markAll = useMarkAllRead();

  return (
    <Container className="mx-0 max-w-3xl space-y-4">
      <PageHeader
        title="Notifications"
        description={unread > 0 ? `${unread} unread` : "All read"}
        actions={
          <>
            {unread > 0 && (
              <Button
                variant="outline"
                disabled={markAll.isPending}
                onClick={() => markAll.mutate()}
              >
                <CheckCheck />
                Mark all as read
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link href="/settings/notifications">
                <Settings />
                Settings
              </Link>
            </Button>
          </>
        }
      />
      {error ? (
        <ErrorState
          error={error}
          noun="your notifications"
          onRetry={() => refetch()}
        />
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : data.totalElements === 0 ? (
        <EmptyState
          icon={<Bell className="h-10 w-10" />}
          title="No notifications yet"
          description="Tasks, leads and other work given to you will show up here"
        />
      ) : (
        <Card
          className={cn(
            "gap-0 overflow-hidden py-0",
            isPlaceholderData && "opacity-60"
          )}
        >
          {groupByDay(data.content).map(({ day, label, items }) => (
            <section key={day} aria-label={label}>
              <h2 className="bg-muted/50 text-muted-foreground border-b px-4 py-2 text-xs font-medium">
                {label}
              </h2>
              <ul className="divide-y border-b">
                {items.map((notification) => (
                  <li key={notification.id}>
                    <NotificationRow notification={notification} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="-mt-px">
            <Pagination
              page={data}
              noun="notifications"
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}
    </Container>
  );
}
