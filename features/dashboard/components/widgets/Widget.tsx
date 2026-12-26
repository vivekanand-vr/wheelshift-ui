import type { ReactNode } from "react";
import { MaybeLink } from "@/components/common/MaybeLink";
import { SectionCard } from "@/components/common/SectionCard";

interface WidgetProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function Widget(props: WidgetProps) {
  return <SectionCard {...props} />;
}

/** Cards in columns. The last one widens, so a row never ends in a gap. */
export function WidgetGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3 2xl:[&>:last-child:nth-child(3n+1)]:col-span-3 2xl:[&>:last-child:nth-child(3n+2)]:col-span-2 lg:max-2xl:[&>:last-child:nth-child(odd)]:col-span-2">
      {children}
    </div>
  );
}

/** One quiet line for a widget without data */
export function WidgetEmpty({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground my-auto py-6 text-center text-sm">
      {children}
    </p>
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
    <ul className="-mx-2 -my-2 divide-y">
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
              <div className="shrink-0 text-right text-sm font-medium tabular-nums">
                {row.aside}
              </div>
            )}
          </MaybeLink>
        </li>
      ))}
    </ul>
  );
}
