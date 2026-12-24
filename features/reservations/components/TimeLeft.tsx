import { cn } from "@/lib/utils";
import type { Reservation } from "../api";
import { timeLeft } from "../utils";

const COLOURS: Record<string, string> = {
  warning: "text-amber-700 dark:text-amber-400 font-medium",
  danger: "text-destructive font-medium",
};

/** How long the vehicle stays reserved */
export function TimeLeft({ reservation }: { reservation: Reservation }) {
  const { text, tone } = timeLeft(reservation.expiryDate);
  return <span className={cn("whitespace-nowrap", COLOURS[tone])}>{text}</span>;
}
