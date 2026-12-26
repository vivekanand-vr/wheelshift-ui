import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { statusTone, TONES, type Tone } from "@/lib/constants/status";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ToneBadgeProps {
  tone: Tone;
  className?: string;
  children: ReactNode;
}

/** A soft pill with a dot, in one of the five tones */
export function ToneBadge({ tone, className, children }: ToneBadgeProps) {
  return (
    <Badge className={cn(TONES[tone].badge, className)}>
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", TONES[tone].dot)}
      />
      {children}
    </Badge>
  );
}

interface StatusBadgeProps {
  /** Any status, priority or severity value from the API */
  status: string | undefined;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <ToneBadge tone={statusTone(status)} className={className}>
      {enumLabel(status)}
    </ToneBadge>
  );
}
