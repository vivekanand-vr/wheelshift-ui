import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

/** Something to know before saving, which does not stop it */
export function Warning({ children }: { children: ReactNode }) {
  return (
    <p className="border-warning/30 bg-warning/10 flex items-start gap-2 rounded-md border p-3 text-sm">
      <AlertTriangle
        className="text-warning mt-0.5 h-4 w-4 shrink-0"
        aria-hidden
      />
      {children}
    </p>
  );
}
