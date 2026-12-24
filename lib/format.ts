import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

/** Shown for values the API left out. */
export const EMPTY = "—";

type Maybe<T> = T | null | undefined;

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const rupeesCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 28800 → "28,800" */
export const formatNumber = (value: Maybe<number>) =>
  value == null ? EMPTY : number.format(value);

/** 519000 → "₹5,19,000" */
export const formatMoney = (value: Maybe<number>) =>
  value == null ? EMPTY : rupees.format(value);

/** 519000 → "₹5.2L", for chart axes */
export const formatMoneyCompact = (value: number) =>
  rupeesCompact.format(value);

/** 5 → "5%" */
export const formatPercent = (value: Maybe<number>) =>
  value == null ? EMPTY : `${number.format(value)}%`;

const formatDateAs = (value: Maybe<string>, pattern: string) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, pattern) : EMPTY;
};

/** "2026-12-04" → "4 Dec 2026". Dates without a time are not shifted. */
export const formatDate = (value: Maybe<string>) =>
  formatDateAs(value, "d MMM yyyy");

/** UTC timestamp → "4 Dec 2026, 15:45" in the user's time zone */
export const formatDateTime = (value: Maybe<string>) =>
  formatDateAs(value, "d MMM yyyy, HH:mm");

/** UTC timestamp → "2 hours ago" */
export const formatRelative = (value: Maybe<string>) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date)
    ? formatDistanceToNow(date, { addSuffix: true })
    : EMPTY;
};

/** "Asha Rao" → "AR" */
export const getInitials = (name: Maybe<string>) =>
  (name ?? "")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const LABELS: Record<string, string> = {
  TODO: "To do",
  FULFILLED: "Completed",
  REVIEW: "In review",
  CNG: "CNG",
  LPG: "LPG",
  AMT: "AMT",
  CVT: "CVT",
  DCT: "DCT",
  // What an employee may see
  ASSIGNMENT: "Own records",
  INCLUDE: "Only this",
  EXCLUDE: "All except this",
};

/** Enum value → label: "STORE_MANAGER" → "Store manager" */
export function enumLabel(value: Maybe<string>): string {
  if (!value) return EMPTY;
  const words = value.replace(/_/g, " ").toLowerCase();
  return LABELS[value] ?? words.charAt(0).toUpperCase() + words.slice(1);
}
