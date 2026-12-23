import { addDays, differenceInHours, parseISO } from "date-fns";
import type { Tone } from "@/lib/constants/status";
import { dayOf, type FieldDef } from "@/lib/fields";
import type { Reservation } from "./api";

const DEFAULT_DAYS = 7;
/** As on the dashboards */
export const EXPIRING_DAYS = 3;

export const VIEWS = {
  active: "Active",
  expiring: "Expiring soon",
  completed: "Completed",
  expired: "Expired",
  cancelled: "Cancelled",
} as const;
export type ReservationView = keyof typeof VIEWS;

export const toView = (value?: string): ReservationView =>
  value && value in VIEWS ? (value as ReservationView) : "active";

/** A reservation holds until the end of its last day. */
export const endOfDay = (day: string) =>
  new Date(`${day}T23:59:59`).toISOString();

export const defaultExpiry = () => dayOf(addDays(new Date(), DEFAULT_DAYS));

export const laterDay = (time: string, days: number) =>
  dayOf(addDays(parseISO(time), days));

export const isActive = ({ status }: Reservation) =>
  status === "PENDING" || status === "CONFIRMED";

/** Time left, amber under 3 days and red under 24 hours */
export function timeLeft(
  expiryDate: string,
  now = new Date()
): { text: string; tone: Tone } {
  const hours = differenceInHours(parseISO(expiryDate), now);
  if (parseISO(expiryDate) <= now) return { text: "Expired", tone: "danger" };
  if (hours < 1) return { text: "Less than an hour", tone: "danger" };
  if (hours < 24)
    return {
      text: `${hours} ${hours === 1 ? "hour" : "hours"}`,
      tone: "danger",
    };
  const days = Math.floor(hours / 24);
  return {
    text: `${days} ${days === 1 ? "day" : "days"}`,
    tone: hours < EXPIRING_DAYS * 24 ? "warning" : "neutral",
  };
}

const deposit: FieldDef = {
  name: "depositAmount",
  label: "Deposit",
  type: "money",
  unit: "₹",
};
const expiry: FieldDef = {
  name: "expiryDate",
  label: "Hold until",
  type: "date",
  required: true,
  notPast: true,
};
const paid: FieldDef = {
  name: "depositPaid",
  label: "Is the deposit paid?",
  type: "boolean",
  buttons: true,
  required: true,
  answers: ["Paid", "Not yet"],
};
const notes: FieldDef = { name: "notes", label: "Notes", type: "textarea" };

export const RESERVATION_FIELDS = {
  create: [deposit, expiry, paid, notes],
  /** Whether it is paid changes on the detail page only */
  edit: [deposit, expiry, notes],
  /** From a lead: the API wants a deposit, which is paid afterwards */
  convert: [{ ...deposit, required: true, positive: true }, expiry, notes],
};
