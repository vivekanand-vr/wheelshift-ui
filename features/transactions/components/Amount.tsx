import { cn } from "@/lib/utils";
import { directionOf, signedAmount } from "../utils";

interface AmountProps {
  type?: string;
  amount?: number;
  className?: string;
}

/** Money in is green with a plus, money out has a minus. */
export function Amount({ type, amount, className }: AmountProps) {
  return (
    <span
      className={cn(
        "whitespace-nowrap tabular-nums",
        !!amount &&
          directionOf(type) === "in" &&
          "text-green-700 dark:text-green-400",
        className
      )}
    >
      {signedAmount(type, amount)}
    </span>
  );
}
