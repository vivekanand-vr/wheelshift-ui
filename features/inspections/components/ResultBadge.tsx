import { ToneBadge } from "@/components/common/StatusBadge";

/** Passed, failed, or not decided yet */
export function ResultBadge({ passed }: { passed: boolean | undefined }) {
  if (passed === undefined)
    return <ToneBadge tone="neutral">No result</ToneBadge>;
  return passed ? (
    <ToneBadge tone="success">Passed</ToneBadge>
  ) : (
    <ToneBadge tone="danger">Failed</ToneBadge>
  );
}
