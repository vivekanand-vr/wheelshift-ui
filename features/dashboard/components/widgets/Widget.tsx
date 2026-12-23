import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { MaybeLink } from "@/components/common/MaybeLink";

interface WidgetProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Widget({
  title,
  description,
  children,
  className,
}: WidgetProps) {
  return (
    <Card className={cn("gap-4 p-5", className)}>
      <div>
        <Typography variant="h6" as="h2">
          {title}
        </Typography>
        {description && (
          <Typography variant="muted" className="text-xs">
            {description}
          </Typography>
        )}
      </div>
      {children}
    </Card>
  );
}

export function WidgetGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      {children}
    </div>
  );
}

/** One quiet line for a widget without data */
export function WidgetEmpty({ children }: { children: ReactNode }) {
  return (
    <Typography variant="muted" className="py-6 text-center">
      {children}
    </Typography>
  );
}

export interface WidgetRow {
  key: string | number;
  title: ReactNode;
  detail?: ReactNode;
  aside?: ReactNode;
  href?: string;
}

/** List of records: a title with details on the left, a figure on the right */
export function WidgetList({
  rows,
  empty,
}: {
  rows: WidgetRow[];
  empty: string;
}) {
  if (rows.length === 0) return <WidgetEmpty>{empty}</WidgetEmpty>;

  return (
    <ul className="-mx-2 divide-y">
      {rows.map((row) => (
        <li key={row.key}>
          <MaybeLink
            href={row.href}
            className="flex items-center justify-between gap-4 rounded-sm px-2 py-2.5"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{row.title}</div>
              {row.detail && (
                <div className="text-muted-foreground truncate text-xs">
                  {row.detail}
                </div>
              )}
            </div>
            {row.aside !== undefined && (
              <div className="shrink-0 text-right text-sm tabular-nums">
                {row.aside}
              </div>
            )}
          </MaybeLink>
        </li>
      ))}
    </ul>
  );
}
