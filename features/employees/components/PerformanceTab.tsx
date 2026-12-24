"use client";

import { useState } from "react";
import { HandCoins, Handshake, IndianRupee, Tag } from "lucide-react";
import { ErrorState } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import { KpiCard } from "@/features/dashboard/components/widgets";
import { PeriodButtons } from "@/features/transactions/components/PeriodButtons";
import type { Period } from "@/features/transactions/utils";
import { EMPTY, formatMoney, formatNumber } from "@/lib/format";
import { usePerformance } from "../api";

export function PerformanceTab({ id }: { id: number }) {
  const [period, setPeriod] = useState<Period>({});
  const { data, error, refetch } = usePerformance(id, period);

  return (
    <div className="space-y-4">
      <PeriodButtons value={period} onChange={setPeriod} />
      {error ? (
        <ErrorState
          error={error}
          noun="the performance"
          onRetry={() => refetch()}
        />
      ) : !data ? (
        <Skeleton className="h-28" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Sales"
            value={formatNumber(data.totalSales ?? 0)}
            icon={Handshake}
          />
          <KpiCard
            label="Revenue"
            value={formatMoney(data.totalRevenue ?? 0)}
            icon={IndianRupee}
          />
          <KpiCard
            label="Commission"
            value={formatMoney(data.totalCommission ?? 0)}
            icon={HandCoins}
          />
          <KpiCard
            label="Average price"
            value={data.totalSales ? formatMoney(data.averageSalePrice) : EMPTY}
            icon={Tag}
          />
        </div>
      )}
    </div>
  );
}
