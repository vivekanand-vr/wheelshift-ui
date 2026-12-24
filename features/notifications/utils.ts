import { isToday, isYesterday, parseISO } from "date-fns";
import { dayOf } from "@/lib/fields";
import { enumLabel, formatDate } from "@/lib/format";
import type {
  Channel,
  Delivery,
  EventType,
  Notification,
  Preference,
  PreferenceRequest,
} from "./types";

/** Where the record of a notification lives. The API varies in upper case. */
const PATHS: Record<string, (id: number | string) => string> = {
  task: (id) => `/tasks?task=${id}`,
  inquiry: (id) => `/leads/${id}`,
  reservation: (id) => `/reservations/${id}`,
  sale: (id) => `/sales/${id}`,
  carinspection: (id) => `/inspections/cars/${id}`,
  motorcycleinspection: (id) => `/inspections/motorcycles/${id}`,
  storagelocation: (id) => `/locations/${id}`,
  event: (id) => `/calendar?event=${id}`,
  employeedatascope: () => "/profile",
};

export const recordPath = (entityType?: string, id?: number | string | null) =>
  id == null
    ? undefined
    : PATHS[(entityType ?? "").replace(/_/g, "").toLowerCase()]?.(id);

/** Some events come with their code instead of a title */
export const titleOf = ({
  title,
  eventType,
}: Pick<Notification, "title" | "eventType">) =>
  title && title !== eventType ? title : enumLabel(eventType);

/** Items under the day they came, newest first as the API sorts them */
export function groupByDay<T extends { createdAt?: string }>(items: T[]) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const day = item.createdAt ? dayOf(item.createdAt) : "";
    groups.set(day, [...(groups.get(day) ?? []), item]);
  }
  return [...groups].map(([day, dayItems]) => ({
    day,
    label: !day
      ? "Earlier"
      : isToday(parseISO(day))
        ? "Today"
        : isYesterday(parseISO(day))
          ? "Yesterday"
          : formatDate(day),
    items: dayItems,
  }));
}

/** Wait before the next try to connect: 2, 4, 8 … seconds, one minute at most */
export const retryDelay = (failures: number) =>
  Math.min(60_000, 2_000 * 2 ** failures);

/** Only the events that are really sent, in the order of the menu */
export const EVENT_GROUPS: {
  title: string;
  events: { type: EventType; label: string }[];
}[] = [
  {
    title: "Tasks",
    events: [
      { type: "TASK_ASSIGNED", label: "A task is assigned to me" },
      { type: "TASK_IN_REVIEW", label: "A task is ready for review" },
      { type: "TASK_COMPLETED", label: "A task is done" },
      { type: "TASK_OVERDUE", label: "A task is overdue" },
    ],
  },
  {
    title: "Customers and sales",
    events: [
      { type: "INQUIRY_ASSIGNED", label: "A lead is assigned to me" },
      { type: "RESERVATION_CREATED", label: "A vehicle is reserved" },
      { type: "RESERVATION_EXPIRING", label: "A reservation expires soon" },
      { type: "RESERVATION_EXPIRED", label: "A reservation has expired" },
      { type: "RESERVATION_CANCELLED", label: "A reservation is cancelled" },
      { type: "SALE_COMPLETED", label: "A vehicle is sold" },
    ],
  },
  {
    title: "Vehicles",
    events: [
      { type: "INSPECTION_FAILED", label: "An inspection fails" },
      { type: "LOCATION_NEAR_CAPACITY", label: "A location is almost full" },
    ],
  },
  {
    title: "Other",
    events: [
      { type: "EVENT_REMINDER", label: "An appointment is about to start" },
      { type: "DATA_SCOPE_CHANGED", label: "The records I may see change" },
    ],
  },
];

export const CHANNELS: { channel: Channel; label: string }[] = [
  { channel: "IN_APP", label: "In app" },
  { channel: "EMAIL", label: "Email" },
  { channel: "PUSH", label: "Phone" },
];

/** What the API does where nothing is saved */
const ON_BY_DEFAULT: Record<Channel, boolean> = {
  IN_APP: true,
  EMAIL: false,
  PUSH: true,
};

const findRow = (
  preferences: Preference[],
  eventType: EventType,
  channel: Channel
) =>
  preferences.find(
    (row) => row.eventType === eventType && row.channel === channel
  );

/** The row of the event decides, then the one for all events */
export const isEnabled = (
  preferences: Preference[],
  eventType: EventType,
  channel: Channel
) =>
  findRow(preferences, eventType, channel)?.enabled ??
  findRow(preferences, "ALL", channel)?.enabled ??
  ON_BY_DEFAULT[channel];

/** "22:00:00" → "22:00", as time inputs hold it */
const toTime = (time?: string) => time?.slice(0, 5) || undefined;

/** Time zone of this device */
export const ownTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The API keeps these per event and channel; people set them once. */
export function deliveryOf(preferences: Preference[]): Delivery {
  const row =
    findRow(preferences, "ALL", "IN_APP") ??
    preferences.find(({ eventType }) => eventType === "ALL") ??
    preferences[0];
  return {
    frequency: row?.frequency ?? "IMMEDIATE",
    quietHoursStart: toTime(row?.quietHoursStart),
    quietHoursEnd: toTime(row?.quietHoursEnd),
    timeZone: row?.timeZone ?? ownTimeZone(),
  };
}

/**
 * The rows that carry new delivery settings: one per channel for all events,
 * and every event with a row of its own, which would keep the old settings.
 */
export function deliveryRequests(
  preferences: Preference[],
  delivery: Delivery
): PreferenceRequest[] {
  const general = CHANNELS.map(({ channel }) => ({
    eventType: "ALL" as const,
    channel,
    enabled: isEnabled(preferences, "ALL", channel),
  }));
  const own = preferences
    .filter(({ eventType }) => eventType !== "ALL")
    .map(({ eventType, channel, enabled }) => ({
      eventType,
      channel,
      enabled: enabled ?? ON_BY_DEFAULT[channel],
    }));
  return [...general, ...own].map((row) => ({
    ...row,
    ...delivery,
    severityThreshold:
      findRow(preferences, row.eventType, row.channel)?.severityThreshold ??
      "INFO",
  }));
}
