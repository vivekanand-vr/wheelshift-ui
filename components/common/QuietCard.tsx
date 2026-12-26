import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

/** One line in place of content that is not there */
export function QuietCard({ children }: { children: ReactNode }) {
  return (
    <Card className="text-muted-foreground items-center gap-4 border-dashed px-5 py-10 text-center text-sm shadow-none">
      {children}
    </Card>
  );
}
