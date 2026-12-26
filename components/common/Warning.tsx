import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";

/** Something to know before saving, which does not stop it */
export function Warning({ children }: { children: ReactNode }) {
  return (
    <div className="border-warning/25 bg-warning-soft flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm">
      <AlertTriangle
        className="text-warning mt-0.5 size-4 shrink-0"
        aria-hidden
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Why a record is as it is, or what comes next. Below the page title. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="border-info/20 bg-info-soft flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm">
      <Info className="text-info mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
