import { useRecordHref } from "@/features/notifications";
import { formatNumber, formatRelative } from "@/lib/format";
import type { NotificationsData } from "../../types";
import { Widget, WidgetList } from "./Widget";

export function NotificationsWidget({
  data,
}: {
  data: NotificationsData | undefined;
}) {
  const hrefOf = useRecordHref();
  return (
    <Widget
      title="Notifications"
      description={`${formatNumber(data?.unreadCount ?? 0)} unread`}
    >
      <WidgetList
        empty="No notifications"
        rows={(data?.recent ?? []).map((item, index) => ({
          key: item.id ?? index,
          title: item.subject,
          detail: item.body,
          aside: (
            <span className="text-muted-foreground text-xs">
              {formatRelative(item.createdAt)}
            </span>
          ),
          href: hrefOf(item.entityType, item.entityId) ?? "/notifications",
        }))}
      />
    </Widget>
  );
}
