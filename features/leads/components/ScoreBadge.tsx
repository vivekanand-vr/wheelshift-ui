import { ToneBadge } from "@/components/common/StatusBadge";
import type { LeadScore } from "../types";
import { scoreTone } from "../utils";

/** "Hot 82" */
export function ScoreBadge({ score }: { score: LeadScore }) {
  return (
    <ToneBadge tone={scoreTone(score)}>
      {score.priority} {score.score}
    </ToneBadge>
  );
}
