import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { formatNumber } from "@/lib/format";
import type { Page } from "@/types";

interface PaginationProps {
  page: Pick<
    Page<unknown>,
    "pageNumber" | "pageSize" | "totalElements" | "totalPages"
  >;
  /** Plural name of the rows, for example "cars" */
  noun: string;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, noun, onPageChange }: PaginationProps) {
  const { pageNumber, pageSize, totalElements, totalPages } = page;
  const from = pageNumber * pageSize + 1;
  const to = Math.min((pageNumber + 1) * pageSize, totalElements);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3">
      <Typography variant="muted">
        Showing {formatNumber(from)} to {formatNumber(to)} of{" "}
        {formatNumber(totalElements)} {noun}
      </Typography>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pageNumber - 1)}
            disabled={pageNumber === 0}
          >
            <ChevronLeft />
            Previous
          </Button>
          <Typography variant="muted" as="span">
            Page {pageNumber + 1} of {formatNumber(totalPages)}
          </Typography>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pageNumber + 1)}
            disabled={pageNumber >= totalPages - 1}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}
