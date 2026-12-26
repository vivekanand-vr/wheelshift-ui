"use client";

import { useState } from "react";
import { HandCoins, Handshake, IndianRupee, Tag } from "lucide-react";
import { ErrorState } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import { KpiCard, KpiGrid } from "@/features/dashboard/components/widgets";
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
        <KpiGrid>
          <KpiCard
            label="Sales"
            value={formatNumber(data.totalSales ?? 0)}
            icon={Handshake}
          />
          <KpiCard
            label="Revenue"
            value={formatMoney(data.totalRevenue ?? 0)}
            icon={IndianRupee}
            tone="success"
          />
          <KpiCard
            label="Commission"
            value={formatMoney(data.totalCommission ?? 0)}
            icon={HandCoins}
            tone="warning"
          />
          <KpiCard
            label="Average price"
            value={data.totalSales ? formatMoney(data.averageSalePrice) : EMPTY}
            icon={Tag}
            tone="info"
          />
        </KpiGrid>
      )}
    </div>
  );
}
