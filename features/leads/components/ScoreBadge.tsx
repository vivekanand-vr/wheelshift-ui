import { Badge } from "@/components/ui/badge";
import { TONES } from "@/lib/constants";
import type { LeadScore } from "../types";
import { scoreTone } from "../utils";

/** "Hot 82" */
export function ScoreBadge({ score }: { score: LeadScore }) {
  return (
    <Badge className={TONES[scoreTone(score)].badge}>
      {score.priority} {score.score}
    </Badge>
  );
}
