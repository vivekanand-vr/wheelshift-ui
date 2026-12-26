"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { today } from "@/lib/fields";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "../api";
import { EventCard, EventChip } from "./EventItem";

export interface CalendarViewProps {
  /** The days to show, as "2026-12-24" */
  days: string[];
  /** The day the calendar stands on */
  current: string;
  eventsOf: (day: string) => CalendarEvent[];
  onOpen: (id: number) => void;
  /** Where the day alone is shown */
  dayHref: (day: string) => string;
  /** Not for those who may only read */
  onAdd?: (day: string) => void;
}

const MAX_CHIPS = 3;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const formatDay = (day: string, pattern: string) =>
  format(parseISO(day), pattern);

/** The number of a day, filled when it is today */
function DayNumber({ day, className }: { day: string; className?: string }) {
  return (
    <span
      aria-current={day === today() ? "date" : undefined}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-full text-sm tabular-nums",
        day === today() && "bg-primary text-primary-foreground font-semibold",
        className
      )}
    >
      {formatDay(day, "d")}
    </span>
  );
}

function AddButton({
  day,
  onAdd,
  className,
}: {
  day: string;
  onAdd: (day: string) => void;
  className?: string;
}) {
  const label = `New appointment on ${formatDay(day, "d MMMM")}`;
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title={label}
      aria-label={label}
      className={className}
      onClick={() => onAdd(day)}
    >
      <Plus />
    </Button>
  );
}

export function MonthView({
  days,
  current,
  eventsOf,
  onOpen,
  dayHref,
  onAdd,
}: CalendarViewProps) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="bg-muted/60 grid grid-cols-7 border-b">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="text-muted-foreground px-2 py-2 text-xs font-medium"
          >
            {weekday}
          </div>
        ))}
      </div>
      <ol className="grid grid-cols-7">
        {days.map((day) => {
          const events = eventsOf(day);
          const hidden = events.length - MAX_CHIPS;
          return (
            <li
              key={day}
              className={cn(
                "group min-h-32 min-w-0 space-y-1 border-r border-b p-1.5 nth-[7n]:border-r-0 nth-last-[-n+7]:border-b-0",
                day.slice(0, 7) !== current.slice(0, 7) &&
                  "bg-muted/40 text-muted-foreground"
              )}
            >
              <div className="flex items-center justify-between">
                <Link
                  href={dayHref(day)}
                  aria-label={formatDay(day, "EEEE, d MMMM")}
                  className="hover:bg-accent focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-[3px]"
                >
                  <DayNumber day={day} />
                </Link>
                {onAdd && (
                  <AddButton
                    day={day}
                    onAdd={onAdd}
                    className="size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                  />
                )}
              </div>
              {events.slice(0, MAX_CHIPS).map((event) => (
                <EventChip key={event.id} event={event} onOpen={onOpen} />
              ))}
              {hidden > 0 && (
                <Link
                  href={dayHref(day)}
                  className="text-muted-foreground hover:text-foreground block px-1.5 text-xs hover:underline"
                >
                  +{hidden} more
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function WeekView({
  days,
  eventsOf,
  onOpen,
  dayHref,
  onAdd,
}: CalendarViewProps) {
  return (
    <Card className="gap-0 overflow-x-auto py-0">
      <ol className="grid min-w-4xl grid-cols-7">
        {days.map((day) => (
          <li key={day} className="min-h-96 min-w-0 border-r last:border-r-0">
            <div className="bg-muted/60 flex items-center justify-between border-b p-2">
              <Link
                href={dayHref(day)}
                aria-label={formatDay(day, "EEEE, d MMMM")}
                className="hover:bg-accent focus-visible:ring-ring/50 flex items-center gap-1 rounded-md pl-1 text-sm outline-none focus-visible:ring-[3px]"
              >
                <span className="text-muted-foreground text-xs">
                  {formatDay(day, "EEE")}
                </span>
                <DayNumber day={day} />
              </Link>
              {onAdd && (
                <AddButton day={day} onAdd={onAdd} className="size-7" />
              )}
            </div>
            <div className="space-y-2 p-2">
              {eventsOf(day).map((event) => (
                <EventCard key={event.id} event={event} onOpen={onOpen} />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function DayList({
  day,
  eventsOf,
  onOpen,
}: Pick<CalendarViewProps, "eventsOf" | "onOpen"> & { day: string }) {
  const events = eventsOf(day);
  return events.length > 0 ? (
    <ul className="space-y-2">
      {events.map((event) => (
        <li key={event.id}>
          <EventCard event={event} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-muted-foreground py-10 text-center text-sm">
      Nothing on this day
    </p>
  );
}

export function DayView({ current, ...props }: CalendarViewProps) {
  return (
    <Card className="p-4">
      <DayList day={current} {...props} />
    </Card>
  );
}

/** For phones: the week as a strip, with the chosen day below */
export function AgendaView({
  days,
  current,
  eventsOf,
  onOpen,
  dayHref,
}: CalendarViewProps) {
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const count = eventsOf(day).length;
          return (
            <li key={day}>
              <Link
                href={dayHref(day)}
                replace
                scroll={false}
                aria-current={day === current ? "true" : undefined}
                aria-label={`${formatDay(day, "EEEE, d MMMM")}, ${count} appointments`}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md border border-transparent py-2",
                  day === current && "bg-accent border-border"
                )}
              >
                <span className="text-muted-foreground text-xs">
                  {formatDay(day, "EEEEE")}
                </span>
                <DayNumber day={day} />
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    count > 0 && "bg-info"
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ol>
      <h3 className="text-sm font-semibold">
        {formatDay(current, "EEEE, d MMMM")}
      </h3>
      <DayList day={current} eventsOf={eventsOf} onOpen={onOpen} />
    </div>
  );
}
