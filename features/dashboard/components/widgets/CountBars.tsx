import { enumLabel, formatNumber } from "@/lib/format";
import { WidgetEmpty } from "./Widget";

interface CountBarsProps {
  /** Label or enum value → count */
  counts: Record<string, number> | undefined;
  /** Leave names such as locations as they are */
  labels?: "enum" | "plain";
  empty: string;
}

/** Horizontal bars comparing counts. Categories without records are left out. */
export function CountBars({ counts, labels = "enum", empty }: CountBarsProps) {
  const rows = Object.entries(counts ?? {}).filter(([, count]) => count > 0);
  if (rows.length === 0) return <WidgetEmpty>{empty}</WidgetEmpty>;
  const max = Math.max(...rows.map(([, count]) => count));

  return (
    <dl className="space-y-3">
      {rows.map(([name, count]) => (
        <div
          key={name}
          className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm"
        >
          <dt className="truncate">
            {labels === "enum" ? enumLabel(name) : name}
          </dt>
          <dd className="font-medium tabular-nums">{formatNumber(count)}</dd>
          <dd className="bg-muted col-span-2 h-2 rounded-full" aria-hidden>
            <div
              className="bg-primary-600 dark:bg-primary-500 h-2 rounded-full"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </dd>
        </div>
      ))}
    </dl>
  );
}
