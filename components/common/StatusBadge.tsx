import { Badge } from "@/components/ui/badge";
import { statusTone, TONES } from "@/lib/constants/status";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  /** Any status, priority or severity value from the API */
  status: string | undefined;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge className={cn(TONES[statusTone(status)].badge, className)}>
      {enumLabel(status)}
    </Badge>
  );
}
