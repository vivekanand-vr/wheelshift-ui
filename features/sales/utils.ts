import { today, type FieldDef } from "@/lib/fields";

export const PAYMENT_METHODS = ["CASH", "LOAN", "CHEQUE", "ONLINE"];
/** What the API uses too when none is given */
export const DEFAULT_COMMISSION_RATE = 5;

const date: FieldDef = {
  name: "saleDate",
  label: "Sale date",
  type: "date",
  required: true,
  notFuture: true,
};
const terms: FieldDef[] = [
  {
    name: "salePrice",
    label: "Sale price",
    type: "money",
    unit: "₹",
    required: true,
    positive: true,
  },
  {
    name: "commissionRate",
    label: "Commission rate",
    type: "decimal",
    unit: "%",
    max: 100,
  },
  {
    name: "paymentMethod",
    label: "Payment method",
    type: "choice",
    options: PAYMENT_METHODS,
    buttons: true,
  },
];

/** A reservation is sold now; any other sale has a date. */
export const saleFields = (hasDate: boolean) =>
  hasDate ? [date, ...terms] : terms;

/**
 * The moment of a sale on the given day. The API refuses the future, so today
 * allows for a clock that runs a little fast.
 */
export const saleMoment = (day: string, now = new Date()) =>
  day === today()
    ? new Date(now.getTime() - 60_000).toISOString()
    : new Date(`${day}T12:00:00`).toISOString();

export interface SaleSums {
  difference?: number;
  differencePercent?: number;
  commission?: number;
  isBelowMinimum: boolean;
}

/** What the typed terms come to. The API calculates the saved commission. */
export function sumsOf(
  price: number | undefined,
  rate: number | undefined,
  listed?: number,
  minimum?: number
): SaleSums {
  if (!price) return { isBelowMinimum: false };
  const difference = listed ? price - listed : undefined;
  return {
    difference,
    differencePercent:
      difference === undefined || !listed
        ? undefined
        : Math.round((difference / listed) * 1000) / 10,
    commission: rate === undefined ? undefined : Math.round(price * rate) / 100,
    isBelowMinimum: minimum !== undefined && price < minimum,
  };
}

/** Both ends of a period, because the API wants both or none */
export function periodOf(startDate?: string, endDate?: string) {
  if (!startDate && !endDate) return undefined;
  return {
    startDate: startDate ?? "2000-01-01",
    endDate: endDate ?? today(),
  };
}
