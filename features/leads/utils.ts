import { addDays, endOfWeek, format } from "date-fns";
import { today, type FieldDef } from "@/lib/fields";
import type { Tone } from "@/lib/constants/status";
import type { Lead, LeadScore } from "./types";

export const LEAD_STATUSES = ["OPEN", "IN_PROGRESS", "RESPONDED", "CLOSED"];

/** The types that the AI scoring understands */
export const LEAD_TYPES = [
  "TEST_DRIVE",
  "PURCHASE",
  "PRICE_NEGOTIATION",
  "FINANCING",
  "VISIT",
  "VEHICLE_INFO",
  "GENERAL",
];

const type: FieldDef = {
  name: "inquiryType",
  label: "What it is about",
  type: "choice",
  options: LEAD_TYPES,
  buttons: true,
};
const details: FieldDef[] = [
  { name: "message", label: "What the client asked", type: "textarea" },
  { name: "followUpDate", label: "Next contact", type: "date" },
];

/** Older leads can have a type that is not in the list; it stays a choice. */
export function leadFields(lead?: Lead): FieldDef[] {
  const old = lead?.inquiryType;
  const options =
    old && !LEAD_TYPES.includes(old) ? [...LEAD_TYPES, old] : LEAD_TYPES;
  return [{ ...type, options }, ...details];
}

const inDays = (days: number) =>
  format(addDays(new Date(), days), "yyyy-MM-dd");

export const followUpShortcuts = () => [
  { label: "Tomorrow", date: inDays(1) },
  { label: "In 3 days", date: inDays(3) },
  { label: "Next week", date: inDays(7) },
];

/** Values of the follow-up filter, and the last day each includes */
export const FOLLOW_UPS: Record<string, { label: string; by: () => string }> = {
  TODAY: { label: "Follow up by today", by: today },
  WEEK: {
    label: "Follow up by Sunday",
    by: () => format(endOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd"),
  },
};

/** The day of the next contact has passed */
export const isLate = ({ status, followUpDate }: Lead) =>
  !!followUpDate && status !== "CLOSED" && followUpDate < today();

/** The vehicle and the client, which the API wants with every update */
export const leadParties = ({ carId, motorcycleId, clientId }: Lead) => ({
  clientId,
  ...(motorcycleId ? { motorcycleId } : { carId }),
});

export const scoreTone = ({ priority }: LeadScore): Tone =>
  (({ Hot: "danger", Warm: "warning" }) as Record<string, Tone>)[
    priority ?? ""
  ] ?? "neutral";

export const SCORE_PARTS: {
  key: keyof NonNullable<LeadScore["breakdown"]>;
  label: string;
  max: number;
}[] = [
  { key: "purchasing_history", label: "Purchase history", max: 30 },
  { key: "inquiry_type", label: "Type of request", max: 20 },
  { key: "reservation_status", label: "Reservation record", max: 15 },
  { key: "inquiry_frequency", label: "Recent activity", max: 15 },
  { key: "response_engagement", label: "Response engagement", max: 10 },
  { key: "vehicle_price_band", label: "Vehicle price band", max: 10 },
];
