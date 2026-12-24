"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney, formatMoneyCompact, formatNumber } from "@/lib/format";
import type { Dto } from "@/types";
import { WidgetEmpty } from "./Widget";

type Month = Dto<"MonthlyRevenue">;

interface MonthlyChartProps {
  months: Month[] | undefined;
  /** What the bars show. The tooltip has both. */
  measure: "revenue" | "salesCount";
}

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

function MonthTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: readonly { payload: Month }[];
}) {
  const month = payload?.[0]?.payload;
  if (!active || !month) return null;
  return (
    <div className="bg-popover text-popover-foreground rounded-md border px-3 py-2 text-xs shadow-md">
      <div className="font-medium">{month.monthName}</div>
      <div>{formatMoney(month.revenue)}</div>
      <div className="text-muted-foreground">
        Sales: {formatNumber(month.salesCount)}
      </div>
    </div>
  );
}

/** Sales by month of the current year */
export function MonthlyChart({ months = [], measure }: MonthlyChartProps) {
  if (!months.some((month) => month[measure])) {
    return <WidgetEmpty>No sales this year yet</WidgetEmpty>;
  }

  return (
    <div className="h-64">
      <ResponsiveContainer
        width="100%"
        height="100%"
        // Until it has measured its place; the default of -1 logs a warning
        initialDimension={{ width: 1, height: 1 }}
      >
        <BarChart
          data={months}
          margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
          accessibilityLayer
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="monthName"
            tick={tick}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={56}
            allowDecimals={false}
            tickFormatter={
              measure === "revenue" ? formatMoneyCompact : formatNumber
            }
          />
          <Tooltip
            content={<MonthTooltip />}
            cursor={{ fill: "var(--accent)" }}
          />
          <Bar
            dataKey={measure}
            fill="var(--color-primary-600)"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
