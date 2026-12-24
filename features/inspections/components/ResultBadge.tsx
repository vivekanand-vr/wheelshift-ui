import { Badge } from "@/components/ui/badge";
import { TONES } from "@/lib/constants";

/** Passed, failed, or not decided yet */
export function ResultBadge({ passed }: { passed: boolean | undefined }) {
  if (passed === undefined) {
    return <Badge className={TONES.neutral.badge}>No result</Badge>;
  }
  return passed ? (
    <Badge className={TONES.success.badge}>Passed</Badge>
  ) : (
    <Badge className={TONES.danger.badge}>Failed</Badge>
  );
}
