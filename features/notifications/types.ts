import type { Dto, DtoWith } from "@/types";

export type Notification = DtoWith<"NotificationJobResponse", "id">;
export type EventType = NonNullable<Notification["eventType"]>;
export type Channel = NonNullable<Notification["channel"]>;

/** What the live stream sends */
export type LiveNotification = Omit<Notification, "id"> & { jobId: number };

/** The spec calls the times objects, but the API writes "22:00:00" */
interface QuietHours {
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export type Preference = Omit<
  DtoWith<"NotificationPreferenceResponse", "id" | "eventType" | "channel">,
  keyof QuietHours
> &
  QuietHours;

/** Replaces the whole row, so nothing may be left out */
export type PreferenceRequest = Omit<
  Required<Dto<"MyNotificationPreferenceRequest">>,
  keyof QuietHours
> &
  QuietHours;

export type Delivery = Pick<
  PreferenceRequest,
  "frequency" | "quietHoursStart" | "quietHoursEnd" | "timeZone"
>;
