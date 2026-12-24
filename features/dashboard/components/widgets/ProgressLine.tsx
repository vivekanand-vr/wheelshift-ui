import { Progress } from "@/components/ui/progress";
import { formatPercent } from "@/lib/format";

interface ProgressLineProps {
  label: string;
  /** For example "3 of 10 sales" */
  detail: string;
  percent: number | undefined;
}

export function ProgressLine({ label, detail, percent }: ProgressLineProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>{detail}</span>
        <span className="font-medium tabular-nums">
          {formatPercent(percent)}
        </span>
      </div>
      <Progress
        aria-label={label}
        value={Math.min(percent ?? 0, 100)}
        className="h-2"
      />
    </div>
  );
}
