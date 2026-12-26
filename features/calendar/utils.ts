import {
  addDays,
  addMonths,
  differenceInMinutes,
  addMinutes,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isValid,
  parseISO,
  setHours,
  startOfHour,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { dayOf, toDateTimeText, type FieldDef } from "@/lib/fields";
import type { CalendarEvent } from "./api";

export const EVENT_TYPES = [
  "TEST_DRIVE",
  "VIEWING",
  "DELIVERY",
  "INSPECTION",
  "MEETING",
  "OTHER",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** The API takes any text as a type; what is not in the list is "other". */
export const typeOf = (type: string): EventType => {
  const name = type
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  return EVENT_TYPES.find((known) => known === name) ?? "OTHER";
};

/** Told apart without full colour vision too; the text always names the type */
export const TYPE_COLORS: Record<EventType, string> = {
  TEST_DRIVE: "bg-event-test-drive",
  VIEWING: "bg-event-viewing",
  DELIVERY: "bg-event-delivery",
  INSPECTION: "bg-event-inspection",
  MEETING: "bg-event-meeting",
  OTHER: "bg-event-other",
};

/** The same colours, faint: behind the text of an appointment */
export const TYPE_TINTS: Record<EventType, string> = {
  TEST_DRIVE: "bg-event-test-drive/12 hover:bg-event-test-drive/20",
  VIEWING: "bg-event-viewing/12 hover:bg-event-viewing/20",
  DELIVERY: "bg-event-delivery/12 hover:bg-event-delivery/20",
  INSPECTION: "bg-event-inspection/12 hover:bg-event-inspection/20",
  MEETING: "bg-event-meeting/12 hover:bg-event-meeting/20",
  OTHER: "bg-event-other/12 hover:bg-event-other/20",
};

/** `agenda` is the week on a phone */
export type View = "month" | "week" | "day" | "agenda";

const MONDAY = { weekStartsOn: 1 } as const;

const daysBetween = (start: Date, end: Date) =>
  eachDayOfInterval({ start, end }).map(dayOf);

/** The days a view shows, as "2026-12-24" */
export function daysOf(view: View, day: string): string[] {
  const date = parseISO(day);
  if (view === "day") return [day];
  if (view === "month")
    return daysBetween(
      startOfWeek(startOfMonth(date), MONDAY),
      endOfWeek(endOfMonth(date), MONDAY)
    );
  return daysBetween(startOfWeek(date, MONDAY), endOfWeek(date, MONDAY));
}

/** The same place in the view before (-1) or after (1) */
export function moveDay(view: View, day: string, direction: 1 | -1): string {
  const date = parseISO(day);
  if (view === "month") return dayOf(addMonths(date, direction));
  return dayOf(addDays(date, view === "day" ? direction : 7 * direction));
}

export function titleOfView(view: View, day: string): string {
  const date = parseISO(day);
  if (view === "month") return format(date, "MMMM yyyy");
  if (view === "day") return format(date, "EEEE, d MMMM yyyy");
  const days = daysOf(view, day);
  const first = parseISO(days[0]);
  const last = parseISO(days[6]);
  return `${format(first, isSameMonth(first, last) ? "d" : "d MMM")} – ${format(last, "d MMM yyyy")}`;
}

/** A day from the URL, or today when it makes no sense */
export const toDay = (text: string | null, now = new Date()) =>
  text && /^\d{4}-\d{2}-\d{2}$/.test(text) && isValid(parseISO(text))
    ? text
    : dayOf(now);

/** Events under the day they start on, in the time zone of the user */
export function byDay(events: CalendarEvent[]) {
  const days = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = dayOf(event.startTime);
    days.set(day, [...(days.get(day) ?? []), event]);
  }
  return days;
}

/** "10:00 – 11:30"; the end shows its day when that is another one */
export function timesOf({ startTime, endTime }: CalendarEvent): string {
  const start = format(parseISO(startTime), "HH:mm");
  if (!endTime) return start;
  const sameDay = dayOf(startTime) === dayOf(endTime);
  return `${start} – ${format(parseISO(endTime), sameDay ? "HH:mm" : "d MMM, HH:mm")}`;
}

export const nameOf = ({ title, name, type }: CalendarEvent) =>
  title || name || type;

export const EVENT_FIELDS: Record<
  "title" | "type" | "times" | "place" | "notes",
  FieldDef[]
> = {
  title: [
    {
      name: "title",
      label: "Title",
      type: "text",
      required: true,
      maxLength: 128,
    },
  ],
  type: [
    {
      name: "type",
      label: "Type",
      type: "choice",
      options: [...EVENT_TYPES],
      required: true,
      buttons: true,
    },
  ],
  times: [
    { name: "startTime", label: "Start", type: "datetime", required: true },
    { name: "endTime", label: "End", type: "datetime" },
  ],
  place: [{ name: "location", label: "Place", type: "text", maxLength: 255 }],
  notes: [{ name: "notes", label: "Notes", type: "textarea", maxLength: 2000 }],
};

/** An hour on the given day: the next one today, otherwise at ten */
export function newTimes(day: string, now = new Date()) {
  const start =
    day === dayOf(now)
      ? addMinutes(startOfHour(now), 60)
      : setHours(parseISO(day), 10);
  return {
    startTime: toDateTimeText(start),
    endTime: toDateTimeText(addMinutes(start, 60)),
  };
}

/** The end after the start has moved: the event stays as long as it was. */
export function shiftEnd(before: string, after: string, end: string): string {
  if (!before || !after || !end) return end;
  const minutes = differenceInMinutes(parseISO(end), parseISO(before));
  return minutes > 0
    ? toDateTimeText(addMinutes(parseISO(after), minutes))
    : end;
}
