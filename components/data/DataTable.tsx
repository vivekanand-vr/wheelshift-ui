"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ListParams, Sort } from "@/hooks/useListParams";
import { cn } from "@/lib/utils";
import type { Page } from "@/types";
import { Pagination } from "./Pagination";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Field the API sorts by. Without it the column is not sortable. */
  sortField?: string;
  /** Extra classes for the header and cells, for example "hidden lg:table-cell" */
  className?: string;
  align?: "left" | "right";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  /** The react-query result of the page to show */
  query: {
    data?: Page<T>;
    error: unknown;
    isPending: boolean;
    isPlaceholderData?: boolean;
    refetch: () => void;
  };
  params: Pick<
    ListParams,
    "sort" | "setSort" | "setPage" | "hasFilters" | "clearFilters"
  >;
  rowKey: (row: T) => string | number;
  /** Plural name of the rows, for example "cars" */
  noun: string;
  /** Shown when there is nothing at all, for example a create button */
  empty?: {
    icon?: ReactNode;
    title?: string;
    description?: string;
    action?: ReactNode;
  };
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string | undefined;
}

const SKELETON_ROWS = 8;

const nextSort = (field: string, sort?: Sort): Sort | undefined => {
  if (sort === `${field},asc`) return `${field},desc`;
  if (sort === `${field},desc`) return undefined;
  return `${field},asc`;
};

/** Table of a list screen: server-side pages and sorting, and all its states. */
export function DataTable<T>({
  columns,
  query,
  params,
  rowKey,
  noun,
  empty,
  onRowClick,
  rowClassName,
}: DataTableProps<T>) {
  const { data, error, isPending, isPlaceholderData, refetch } = query;

  if (error) {
    return <ErrorState error={error} noun={noun} onRetry={() => refetch()} />;
  }

  if (data?.content.length === 0) {
    if (data.totalElements > 0) {
      // The page in the URL no longer exists
      return (
        <EmptyState
          title="Nothing on this page"
          action={
            <Button variant="outline" onClick={() => params.setPage(0)}>
              Go to the first page
            </Button>
          }
        />
      );
    }
    return params.hasFilters ? (
      <EmptyState
        icon={<SearchX />}
        title={`No ${noun} match these filters`}
        action={
          <Button variant="outline" onClick={params.clearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={empty?.icon}
        title={empty?.title ?? `No ${noun} yet`}
        description={empty?.description}
        action={empty?.action}
      />
    );
  }

  const cellClass = (column: Column<T>) =>
    cn(
      "px-4 first:pl-5 last:pr-5",
      column.align === "right" && "text-right whitespace-nowrap tabular-nums",
      column.className
    );

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" aria-busy={isPending}>
          <thead className="bg-muted/60 border-b">
            <tr>
              {columns.map((column) => {
                const { sortField } = column;
                const direction =
                  sortField && params.sort?.startsWith(`${sortField},`)
                    ? params.sort.endsWith("desc")
                      ? "descending"
                      : "ascending"
                    : undefined;
                const SortIcon =
                  direction === "ascending"
                    ? ArrowUp
                    : direction === "descending"
                      ? ArrowDown
                      : ArrowUpDown;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={direction}
                    className={cn(
                      "text-muted-foreground h-10 text-left text-xs font-medium whitespace-nowrap",
                      cellClass(column)
                    )}
                  >
                    {sortField ? (
                      <button
                        type="button"
                        onClick={() =>
                          params.setSort(nextSort(sortField, params.sort))
                        }
                        className={cn(
                          "hover:text-foreground inline-flex cursor-pointer items-center gap-1",
                          direction && "text-link"
                        )}
                      >
                        {column.header}
                        <SortIcon
                          className={cn("size-3.5", !direction && "opacity-50")}
                          aria-hidden
                        />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={cn("divide-y", isPlaceholderData && "opacity-60")}>
            {data
              ? data.content.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className={cn(
                      "hover:bg-accent transition-colors",
                      onRowClick &&
                        "focus-visible:bg-accent cursor-pointer outline-none",
                      rowClassName?.(row)
                    )}
                    {...(onRowClick && {
                      tabIndex: 0,
                      onClick: () => onRowClick(row),
                      onKeyDown: (event) => {
                        if (
                          event.key === "Enter" &&
                          event.target === event.currentTarget
                        )
                          onRowClick(row);
                      },
                    })}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn("py-3", cellClass(column))}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))
              : Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn("py-4", cellClass(column))}
                      >
                        <Skeleton className="h-4 w-full max-w-32" />
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {data && (
        <Pagination page={data} noun={noun} onPageChange={params.setPage} />
      )}
    </Card>
  );
}
