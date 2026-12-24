import {
  endOfMonth,
  format,
  startOfMonth,
  startOfYear,
  subMonths,
} from "date-fns";
import { PAYMENT_METHODS } from "@/lib/constants";
import { today, type FieldDef } from "@/lib/fields";
import { formatMoney } from "@/lib/format";
import type { Transaction } from "./api";

export const TRANSACTION_TYPES = [
  "PURCHASE",
  "REPAIR",
  "FEE",
  "DEPOSIT",
  "REFUND",
  "SALE",
];

/** Only a sale creates rows of its type. */
const isSale = (type?: string) => type === "SALE";
export const isLocked = ({ transactionType }: Transaction) =>
  isSale(transactionType);

/**
 * Which way the money went; amounts are always positive. Fees have no
 * direction, because rent and salaries are fees as well.
 */
export function directionOf(type?: string): "in" | "out" | undefined {
  if (type === "SALE" || type === "DEPOSIT") return "in";
  if (type === "PURCHASE" || type === "REPAIR" || type === "REFUND")
    return "out";
}

const SIGNS = { in: "+", out: "−" };

/** "−₹8,500" for a repair */
export function signedAmount(type?: string, amount?: number) {
  const direction = amount ? directionOf(type) : undefined;
  return `${direction ? SIGNS[direction] : ""}${formatMoney(amount)}`;
}

export const TRANSACTION_FIELDS: FieldDef[] = [
  {
    name: "transactionType",
    label: "Type",
    type: "choice",
    options: TRANSACTION_TYPES.filter((type) => !isSale(type)),
    buttons: true,
    required: true,
  },
  {
    name: "amount",
    label: "Amount",
    type: "money",
    unit: "₹",
    required: true,
    positive: true,
  },
  {
    name: "transactionDate",
    label: "Date",
    type: "date",
    required: true,
    notFuture: true,
  },
  {
    name: "paymentMethod",
    label: "Payment method",
    type: "choice",
    options: PAYMENT_METHODS,
  },
  { name: "vendorName", label: "Vendor", type: "text", maxLength: 128 },
  { name: "description", label: "Description", type: "textarea" },
];

export interface Period {
  startDate?: string;
  endDate?: string;
}

/** The periods people ask for most, for one tap each */
export function quickPeriods(
  now = new Date()
): { label: string; period: Period }[] {
  const day = (date: Date) => format(date, "yyyy-MM-dd");
  const lastMonth = subMonths(now, 1);
  return [
    { label: "All time", period: {} },
    {
      label: "This month",
      period: { startDate: day(startOfMonth(now)), endDate: day(now) },
    },
    {
      label: "Last month",
      period: {
        startDate: day(startOfMonth(lastMonth)),
        endDate: day(endOfMonth(lastMonth)),
      },
    },
    {
      label: "This year",
      period: { startDate: day(startOfYear(now)), endDate: day(now) },
    },
  ];
}

/** "This month" for one of the periods above */
export const nameOfPeriod = ({ startDate, endDate }: Period) =>
  quickPeriods().find(
    ({ period }) => period.startDate === startDate && period.endDate === endDate
  )?.label;

/** The API sums the last year when a date is missing, unlike its list. */
export const summaryPeriod = ({ startDate, endDate }: Period) => ({
  startDate: startDate ?? "2000-01-01",
  endDate: endDate ?? today(),
});

/** Links typed by people: only web addresses may be opened. */
export const webLink = (url?: string) =>
  url && /^https?:\/\//i.test(url) ? url : undefined;
