"use client";

import { ErrorState } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Widget,
  WidgetGrid,
} from "@/features/dashboard/components/widgets/Widget";
import { PAYMENT_METHODS } from "@/lib/constants";
import { enumLabel, formatMoney, formatNumber } from "@/lib/format";
import { useTransactionSummary } from "../api";
import { nameOfPeriod, TRANSACTION_TYPES, type Period } from "../utils";
import { Amount } from "./Amount";

/** Totals of the chosen period, whatever type or method the list shows */
export function TransactionSummary({ period }: { period: Period }) {
  const { data, error, refetch } = useTransactionSummary(period);
  if (error) {
    return (
      <ErrorState error={error} noun="the totals" onRetry={() => refetch()} />
    );
  }
  if (!data) return <Skeleton className="h-40" />;

  const count = data.transactionCount ?? 0;
  const span = nameOfPeriod(period) ?? "Chosen period";
  return (
    <WidgetGrid>
      <Widget
        title="Totals by type"
        description={`${span}, ${formatNumber(count)} ${count === 1 ? "transaction" : "transactions"}`}
      >
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {TRANSACTION_TYPES.map((type) => (
            <div key={type}>
              <dt className="text-muted-foreground text-xs font-medium">
                {enumLabel(type)}
              </dt>
              <dd className="mt-1 text-lg font-semibold">
                <Amount type={type} amount={data.totalsByType?.[type] ?? 0} />
              </dd>
            </div>
          ))}
        </dl>
      </Widget>
      <Widget title="Sales by payment method" description={span}>
        <dl className="grid grid-cols-2 gap-4 2xl:grid-cols-4">
          {PAYMENT_METHODS.map((method) => (
            <div key={method}>
              <dt className="text-muted-foreground text-xs font-medium">
                {enumLabel(method)}
              </dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {formatMoney(data.salesByPaymentMethod?.[method] ?? 0)}
              </dd>
            </div>
          ))}
        </dl>
      </Widget>
    </WidgetGrid>
  );
}
