import { Warning } from "@/components/common";
import { EMPTY, formatMoney, formatPercent } from "@/lib/format";
import { sumsOf } from "../utils";

const signed = (amount: number) =>
  `${amount > 0 ? "+" : amount < 0 ? "−" : ""}${formatMoney(Math.abs(amount))}`;

interface SaleSummaryProps {
  price?: number;
  /** In percent */
  rate?: number;
  /** Selling price of the vehicle */
  listed?: number;
  /** Lowest price allowed, which only motorcycles have */
  minimum?: number;
}

/** Follows the price while it is typed */
export function SaleSummary({
  price,
  rate,
  listed,
  minimum,
}: SaleSummaryProps) {
  const { difference, differencePercent, commission, isBelowMinimum } = sumsOf(
    price,
    rate,
    listed,
    minimum
  );
  const rows = [
    { label: "Listed price", value: formatMoney(listed) },
    {
      label: "Difference",
      value:
        difference === undefined
          ? EMPTY
          : `${signed(difference)} (${formatPercent(Math.abs(differencePercent ?? 0))})`,
    },
    { label: "Commission", value: formatMoney(commission) },
  ];
  return (
    <div className="space-y-3">
      <dl className="bg-muted/50 grid gap-3 rounded-md border p-4 sm:grid-cols-3">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="text-sm font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {isBelowMinimum && (
        <Warning>
          This is below the minimum price of {formatMoney(minimum)}.
        </Warning>
      )}
    </div>
  );
}
