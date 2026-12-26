"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { ListParams } from "@/hooks/useListParams";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface FilterBase<F extends string> {
  /** Name of the API parameter, also used in the URL */
  key: F;
  label: string;
  className?: string;
  /** Rarely needed: waits behind "More filters" */
  advanced?: boolean;
}

export type FilterDefinition<F extends string> = FilterBase<F> &
  (
    | { type: "search" }
    | { type: "number" }
    | { type: "date" }
    | {
        type: "select";
        /** Enum values, or values with their own label */
        options: readonly (string | { value: string; label: string })[];
      }
  );

interface FilterBarProps<F extends string> {
  filters: FilterDefinition<F>[];
  params: Pick<
    ListParams<F>,
    "filters" | "setFilters" | "clearFilters" | "hasFilters"
  >;
  /** Further controls, for example a picker */
  children?: ReactNode;
}

const ALL = "__all__";

interface FilterControlProps {
  label: string;
  value: string;
  onChange: (value: string | undefined) => void;
  className?: string;
}

function TypedFilter({
  type,
  label,
  value,
  onChange,
  className,
}: FilterControlProps & { type: "search" | "number" | "date" }) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);
  const debounced = useDebouncedValue(text);

  // Follow changes made elsewhere: "Clear filters" or the back button
  if (value !== applied) {
    setApplied(value);
    if (value !== text.trim()) setText(value);
  }

  useEffect(() => {
    const next = debounced.trim();
    if (debounced === text && next !== value) onChange(next || undefined);
    // Only typing applies a filter; `value` changing must not
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div
      className={cn(
        "border-input bg-card focus-within:border-ring focus-within:ring-ring/50 flex h-9 items-center gap-2 rounded-md border pl-3 shadow-xs transition-[color,box-shadow] focus-within:ring-[3px]",
        className
      )}
    >
      {type === "search" && (
        <Search className="text-muted-foreground size-4 shrink-0" />
      )}
      {(type === "date" || (type === "number" && text)) && (
        // Dates have no placeholder, and a number hides it
        <span
          aria-hidden
          className="text-muted-foreground shrink-0 text-xs font-medium"
        >
          {label}
        </span>
      )}
      <Input
        type={type === "search" ? "text" : type}
        aria-label={label}
        title={label}
        placeholder={label}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-full flex-1 border-0 bg-transparent pr-3 pl-0 shadow-none focus-visible:ring-0"
      />
    </div>
  );
}

/** Filters of a list screen. They apply at once and live in the URL. */
export function FilterBar<F extends string>({
  filters,
  params,
  children,
}: FilterBarProps<F>) {
  const set = (key: F) => (value: string | undefined) =>
    params.setFilters({ [key]: value } as Partial<Record<F, string>>);

  const advanced = filters.filter((filter) => filter.advanced);
  const applied = advanced.filter(({ key }) => params.filters[key]).length;
  // Open from the start when one of them is at work
  const [isOpen, setOpen] = useState(applied > 0);
  const shown = isOpen ? filters : filters.filter((f) => !f.advanced);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {shown.map((filter) => {
        const value = params.filters[filter.key] ?? "";

        if (filter.type !== "select") {
          return (
            <TypedFilter
              key={filter.key}
              type={filter.type}
              label={filter.label}
              value={value}
              onChange={set(filter.key)}
              className={cn(
                filter.type === "search"
                  ? "w-full sm:w-72"
                  : filter.type === "date"
                    ? "w-full sm:w-60"
                    : "w-full sm:w-36",
                filter.className
              )}
            />
          );
        }

        return (
          <Select
            key={filter.key}
            value={value || ALL}
            onValueChange={(next) =>
              set(filter.key)(next === ALL ? undefined : next)
            }
          >
            <SelectTrigger
              aria-label={filter.label}
              className={cn(
                "w-full sm:w-auto sm:min-w-36",
                value && "border-primary bg-accent text-link font-medium",
                filter.className
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{filter.label}: all</SelectItem>
              {filter.options.map((option) => {
                const { value, label } =
                  typeof option === "string"
                    ? { value: option, label: enumLabel(option) }
                    : option;
                return (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        );
      })}
      {children}
      {advanced.length > 0 && (
        <Button
          variant="outline"
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
        >
          <SlidersHorizontal />
          {isOpen ? "Fewer filters" : "More filters"}
          {!isOpen && applied > 0 && ` (${applied})`}
        </Button>
      )}
      {params.hasFilters && (
        <Button variant="ghost" onClick={params.clearFilters}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  );
}
