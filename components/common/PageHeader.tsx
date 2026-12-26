import type { ReactNode } from "react";
import { BackLink } from "./BackLink";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Status and key facts of a record, in a row below its title */
  meta?: ReactNode;
  /** A picture before the title, for example of a person */
  media?: ReactNode;
  /** The list or the record that this page belongs to */
  back?: { href: string; label: string };
  actions?: ReactNode;
  className?: string;
}

/** Title and actions of a page: the same for lists, records and forms */
export function PageHeader({
  title,
  description,
  meta,
  media,
  back,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={className}>
      {back && <BackLink {...back} />}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          {media}
          <div className="min-w-0">
            <h1 className="text-2xl leading-8 font-semibold tracking-tight break-words">
              {title}
            </h1>
            {meta && (
              <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                {meta}
              </div>
            )}
            {description && (
              <p className="text-muted-foreground mt-1 text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
}
