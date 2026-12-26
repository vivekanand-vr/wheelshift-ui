import { MapPin, User } from "lucide-react";
import { summaryName } from "@/features/vehicles/utils";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "../api";
import {
  EVENT_TYPES,
  nameOf,
  timesOf,
  TYPE_COLORS,
  TYPE_TINTS,
  typeOf,
} from "../utils";

interface EventItemProps {
  event: CalendarEvent;
  onOpen: (id: number) => void;
}

const describe = (event: CalendarEvent) =>
  `${timesOf(event)}, ${nameOf(event)}, ${enumLabel(event.type)}`;

const focusRing =
  "focus-visible:ring-ring/50 cursor-pointer outline-none focus-visible:ring-[3px]";

/** One line, for a day of the month */
export function EventChip({ event, onOpen }: EventItemProps) {
  return (
    <button
      type="button"
      title={describe(event)}
      aria-label={describe(event)}
      onClick={() => onOpen(event.id)}
      className={cn(
        "text-foreground flex w-full items-center gap-1.5 overflow-hidden rounded-md pr-1.5 text-left text-xs leading-6 transition-colors",
        TYPE_TINTS[typeOf(event.type)],
        focusRing
      )}
    >
      <span
        className={cn("w-1 self-stretch", TYPE_COLORS[typeOf(event.type)])}
      />
      <span className="tabular-nums">{timesOf(event).slice(0, 5)}</span>
      <span className="truncate font-medium">{nameOf(event)}</span>
    </button>
  );
}

/** With what one needs to know, for a week, a day or a phone */
export function EventCard({ event, onOpen }: EventItemProps) {
  const vehicle = summaryName(event.vehicle);
  return (
    <button
      type="button"
      onClick={() => onOpen(event.id)}
      className={cn(
        "bg-card hover:bg-accent flex w-full overflow-hidden rounded-lg border text-left text-sm shadow-xs transition-colors",
        focusRing
      )}
    >
      <span
        className={cn(
          "w-1.5 shrink-0 self-stretch",
          TYPE_COLORS[typeOf(event.type)]
        )}
      />
      <span className="min-w-0 flex-1 space-y-1 p-2.5">
        <span className="text-muted-foreground block text-xs tabular-nums">
          {timesOf(event)}
        </span>
        <span className="block font-medium break-words">{nameOf(event)}</span>
        <span className="text-muted-foreground block text-xs">
          {enumLabel(event.type)}
          {vehicle && `, ${vehicle}`}
        </span>
        {event.clientName && (
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <User className="size-3 shrink-0" aria-hidden />
            <span className="truncate">{event.clientName}</span>
          </span>
        )}
        {event.location && (
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <MapPin className="size-3 shrink-0" aria-hidden />
            <span className="truncate">{event.location}</span>
          </span>
        )}
      </span>
    </button>
  );
}

/** What the colours mean */
export function TypeLegend() {
  return (
    <ul
      aria-label="Types"
      className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs"
    >
      {EVENT_TYPES.map((type) => (
        <li key={type} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-xs", TYPE_COLORS[type])} />
          {enumLabel(type)}
        </li>
      ))}
    </ul>
  );
}
