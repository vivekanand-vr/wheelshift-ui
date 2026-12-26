"use client";

import Link from "next/link";
import {
  Bell,
  Calendar,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Handshake,
  MessageSquare,
  ShieldUser,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { formatDateTime, formatRelative } from "@/lib/format";
import { TONES, type Tone } from "@/lib/constants/status";
import { cn } from "@/lib/utils";
import { useMarkRead } from "../api";
import { useRecordHref } from "../hooks";
import type { Notification } from "../types";
import { titleOf } from "../utils";

/** By the first word of the event type, as in the menu */
const ICONS: Record<string, LucideIcon> = {
  INQUIRY: MessageSquare,
  RESERVATION: CalendarCheck,
  SALE: Handshake,
  INSPECTION: ClipboardCheck,
  TASK: FileText,
  LOCATION: Warehouse,
  EVENT: Calendar,
  DATA: ShieldUser,
};

const TONE_OF: Record<string, Tone> = {
  INFO: "info",
  WARN: "warning",
  CRITICAL: "danger",
};

interface NotificationRowProps {
  notification: Notification;
  /** For the menu of the bell, which closes */
  onOpen?: () => void;
}

/** Opens the record and marks the notification as read */
export function NotificationRow({
  notification,
  onOpen,
}: NotificationRowProps) {
  const { id, eventType, severity, message, createdAt, read } = notification;
  const href = useRecordHref()(notification.entityType, notification.entityId);
  const { mutate: markRead } = useMarkRead();
  const Icon = ICONS[(eventType ?? "").split("_")[0]] ?? Bell;

  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          TONES[TONE_OF[severity ?? "INFO"]].badge
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn("block text-sm break-words", !read && "font-semibold")}
        >
          {titleOf(notification)}
        </span>
        <span className="text-muted-foreground line-clamp-2 text-sm break-words">
          {message}
        </span>
        <span
          className="text-muted-foreground mt-1 block text-xs"
          title={formatDateTime(createdAt)}
        >
          {formatRelative(createdAt)}
        </span>
      </span>
      {!read && (
        <span className="bg-primary mt-2 size-2 shrink-0 rounded-full">
          <span className="sr-only">Unread</span>
        </span>
      )}
    </>
  );
  const className =
    "hover:bg-accent focus-visible:ring-ring/50 flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-inset";
  const open = () => {
    if (!read) markRead(id);
    if (href) onOpen?.();
  };

  if (href) {
    return (
      <Link href={href} onClick={open} className={className}>
        {content}
      </Link>
    );
  }
  return read ? (
    <div className={cn(className, "hover:bg-transparent")}>{content}</div>
  ) : (
    <button
      type="button"
      onClick={open}
      className={cn(className, "cursor-pointer")}
      title="Mark as read"
    >
      {content}
    </button>
  );
}
