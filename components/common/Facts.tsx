import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FactsProps {
  items: { label: string; value: ReactNode }[];
  className?: string;
}

/** Labels with their values, in as many columns as there is room for */
export function Facts({ items, className }: FactsProps) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-x-6 gap-y-5",
        className
      )}
    >
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0 space-y-1">
          <dt className="text-muted-foreground text-xs font-medium">{label}</dt>
          <dd className="text-sm font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
