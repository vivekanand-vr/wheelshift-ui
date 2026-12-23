import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TASK_PRIORITY_DISPLAY, TASK_STATUS_DISPLAY } from "../constants";
import type { TaskPriority, TaskStatus } from "../types";

const badgeClass = "shrink-0 rounded-sm text-[10px]";

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { label, badge } = TASK_STATUS_DISPLAY[status];
  return <Badge className={cn(badgeClass, badge)}>{label}</Badge>;
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const { label, badge } = TASK_PRIORITY_DISPLAY[priority];
  return <Badge className={cn(badgeClass, badge)}>{label}</Badge>;
}
