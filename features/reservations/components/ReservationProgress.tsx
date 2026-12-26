import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Reservation } from "../api";

/** Reserved → Deposit paid → Sold */
export function ReservationProgress({
  reservation: { depositPaid, status },
}: {
  reservation: Reservation;
}) {
  const steps = [
    { label: "Reserved", done: true },
    { label: "Deposit paid", done: !!depositPaid },
    { label: "Sold", done: status === "FULFILLED" },
  ];
  return (
    <ol className="flex pt-1 pb-3">
      {steps.map(({ label, done }, index) => (
        <li
          key={label}
          className="relative flex flex-1 flex-col items-center gap-2 text-center"
        >
          {index > 0 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-3.5 right-1/2 h-0.5 w-full",
                done ? "bg-primary" : "bg-border"
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "z-10 flex size-7 items-center justify-center rounded-full border text-xs font-medium",
              done
                ? "bg-primary border-primary text-primary-foreground"
                : "bg-card text-muted-foreground"
            )}
          >
            {done ? <Check className="size-4" /> : index + 1}
          </span>
          <span className={cn("text-sm", !done && "text-muted-foreground")}>
            {label}
            <span className="sr-only">{done ? ", done" : ", not yet"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
