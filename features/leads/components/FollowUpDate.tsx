import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Lead } from "../types";
import { isLate } from "../utils";

/** The day of the next contact, marked when it has passed */
export function FollowUpDate({ lead }: { lead: Lead }) {
  const late = isLate(lead);
  return (
    <span
      className={cn(
        "whitespace-nowrap",
        late && "text-destructive font-medium"
      )}
    >
      {formatDate(lead.followUpDate)}
      {late && " (late)"}
    </span>
  );
}
