import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Location } from "../api";

const FILLS = {
  normal: ["bg-primary-600", "bg-primary-300"],
  warning: ["bg-amber-600", "bg-amber-300"],
  full: ["bg-red-600", "bg-red-300"],
};

const NEARLY_FULL = 80;

/** Cars and motorcycles as two shades of one bar, with the figures as text. */
export function CapacityBar({ location }: { location: Location }) {
  const {
    totalCapacity: total = 0,
    currentCarCount: cars = 0,
    currentMotorcycleCount: motorcycles = 0,
  } = location;
  const used = cars + motorcycles;
  const free = location.availableCapacity ?? Math.max(0, total - used);
  const percent = total > 0 ? (used / total) * 100 : 0;
  const isFull = free <= 0;
  const [carFill, motorcycleFill] =
    FILLS[isFull ? "full" : percent >= NEARLY_FULL ? "warning" : "normal"];
  const width = (count: number) =>
    `${total > 0 ? Math.min(100, (count / total) * 100) : 0}%`;

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex justify-between gap-2 text-sm">
        <span className="font-medium">
          {isFull ? "Full" : `${formatNumber(free)} free`}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {formatNumber(used)} of {formatNumber(total)} used
        </span>
      </div>
      <div
        className="bg-muted flex h-2 gap-0.5 overflow-hidden rounded-full"
        aria-hidden
      >
        {cars > 0 && (
          <div
            className={cn("rounded-full", carFill)}
            style={{ width: width(cars) }}
          />
        )}
        {motorcycles > 0 && (
          <div
            className={cn("rounded-full", motorcycleFill)}
            style={{ width: width(motorcycles) }}
          />
        )}
      </div>
      <div className="text-muted-foreground flex gap-4">
        {[
          { label: "Cars", count: cars, fill: carFill },
          { label: "Motorcycles", count: motorcycles, fill: motorcycleFill },
        ].map(({ label, count, fill }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", fill)} aria-hidden />
            {label} {formatNumber(count)}
          </span>
        ))}
      </div>
    </div>
  );
}
