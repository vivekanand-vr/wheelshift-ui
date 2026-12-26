import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** At the end of the title row: a button, a badge or a note */
  action?: ReactNode;
  /** For lists and tables, which reach the edges of the card */
  flush?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** A titled card: the one building block of dashboards, records and forms */
export function SectionCard({
  title,
  description,
  action,
  flush,
  id,
  className,
  children,
}: SectionCardProps) {
  return (
    <Card
      id={id}
      className={cn("min-w-0 gap-0 overflow-hidden py-0", className)}
    >
      <div className="flex min-h-14.25 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-5 py-2.5">
        <div className="min-w-0">
          <h2 className="text-base leading-5 font-semibold">{title}</h2>
          {description && (
            <p className="text-muted-foreground text-xs leading-4">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {flush ? (
        children
      ) : (
        <div className="flex flex-1 flex-col gap-4 p-5">{children}</div>
      )}
    </Card>
  );
}
