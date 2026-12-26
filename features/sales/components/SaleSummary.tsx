import { Facts, Warning } from "@/components/common";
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
      <Facts
        items={rows}
        className="bg-muted/60 rounded-lg border p-4 tabular-nums"
      />
      {isBelowMinimum && (
        <Warning>
          This is below the minimum price of {formatMoney(minimum)}.
        </Warning>
      )}
    </div>
  );
}
