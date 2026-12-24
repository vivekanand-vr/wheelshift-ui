"use client";

import { Button } from "@/components/ui/button";
import { nameOfPeriod, quickPeriods, type Period } from "../utils";

interface PeriodButtonsProps {
  value: Period;
  onChange: (period: Period) => void;
}

/** The usual periods, one tap each */
export function PeriodButtons({ value, onChange }: PeriodButtonsProps) {
  const chosen = nameOfPeriod(value);
  return (
    <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
      {quickPeriods().map(({ label, period }) => (
        <Button
          key={label}
          size="sm"
          variant={label === chosen ? "secondary" : "outline"}
          aria-pressed={label === chosen}
          onClick={() => onChange(period)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
