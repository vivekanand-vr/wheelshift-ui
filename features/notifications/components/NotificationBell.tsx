"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { ErrorState } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkAllRead, useNotifications, useUnreadCount } from "../api";
import { NotificationRow } from "./NotificationRow";

const LATEST = { page: 0, size: 8 };

function LatestNotifications({ onOpen }: { onOpen: () => void }) {
  const { data, error, refetch } = useNotifications(LATEST);
  if (error) {
    return (
      <ErrorState
        error={error}
        noun="your notifications"
        onRetry={() => refetch()}
      />
    );
  }
  if (!data) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
    );
  }
  if (data.content.length === 0) {
    return (
      <p className="text-muted-foreground p-8 text-center text-sm">
        No notifications yet
      </p>
    );
  }
  return (
    <ul className="divide-y">
      {data.content.map((notification) => (
        <li key={notification.id}>
          <NotificationRow notification={notification} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: unread = 0 } = useUnreadCount();
  const markAll = useMarkAllRead();
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          title="Notifications"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-5 px-1 tabular-nums"
            >
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label="Notifications"
        className="w-96 max-w-[calc(100vw-1rem)]"
      >
        <div className="flex h-12 items-center justify-between gap-2 border-b pr-2 pl-4">
          <h2 className="text-sm font-semibold">Notifications</h2>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={markAll.isPending}
              onClick={() => markAll.mutate()}
            >
              Mark all as read
            </Button>
          )}
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          <LatestNotifications onOpen={close} />
        </div>
        <div className="flex justify-between border-t p-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/notifications" onClick={close}>
              See all
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/settings/notifications" onClick={close}>
              Settings
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
