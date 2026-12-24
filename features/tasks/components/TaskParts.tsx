import { CalendarClock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Task } from "../api";
import { isOverdue } from "../utils";

/** Red, and with a word, once it has passed */
export function DueDate({ task }: { task: Task }) {
  if (!task.dueDate) return null;
  const overdue = isOverdue(task);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap",
        overdue && "text-destructive font-medium"
      )}
    >
      <CalendarClock className="h-3.5 w-3.5" aria-hidden />
      {formatDate(task.dueDate)}
      {overdue && ", overdue"}
    </span>
  );
}

export function Assignee({ name }: { name?: string }) {
  if (!name) return <span className="text-muted-foreground">Unassigned</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <Avatar className="size-6">
        <AvatarFallback className="text-[10px] font-medium">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate">{name}</span>
    </span>
  );
}

export function Tags({ tags = [] }: { tags?: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
      {tags.map((tag) => (
        <li
          key={tag}
          className="bg-muted text-muted-foreground rounded-sm px-1.5 py-0.5 text-xs break-all"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
