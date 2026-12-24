"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

/** What the caller of any picker sets */
export interface PickerProps<T> {
  value: T | null;
  onChange: (value: T | null) => void;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Whether the choice can be removed again. Default true. */
  clearable?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
}

interface EntityPickerProps<T> extends PickerProps<T> {
  queryKey: readonly unknown[];
  search: (text: string) => Promise<T[]>;
  getKey: (item: T) => string | number;
  getLabel: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  isItemDisabled?: (item: T) => boolean;
  searchPlaceholder: string;
  /** Above the list, for example a Car / Motorcycle switch */
  header?: ReactNode;
  /** Below the list, for example "Assign to me". Call `close` when done. */
  footer?: (close: () => void) => ReactNode;
}

/** Searchable single choice. The entity pickers in this folder build on it. */
export function EntityPicker<T>({
  value,
  onChange,
  id,
  placeholder = "Select…",
  disabled,
  clearable = true,
  className,
  "aria-invalid": ariaInvalid,
  queryKey,
  search,
  getKey,
  getLabel,
  renderItem,
  isItemDisabled,
  searchPlaceholder,
  header,
  footer,
}: EntityPickerProps<T>) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const query = useDebouncedValue(text.trim(), 300);

  const { data, error, isFetching } = useQuery({
    queryKey: ["picker", ...queryKey, query],
    queryFn: () => search(query),
    enabled: open,
    placeholderData: keepPreviousData,
  });
  const items = data ?? [];
  const optionId = (index: number) => `${listId}-${index}`;

  const close = () => {
    setOpen(false);
    setText("");
    setActive(0);
  };

  const select = (item: T | undefined) => {
    if (!item || isItemDisabled?.(item)) return;
    onChange(item);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = Math.min(Math.max(active + step, 0), items.length - 1);
      setActive(Math.max(next, 0));
      document
        .getElementById(optionId(next))
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault(); // do not submit the form around the picker
      select(items[active]);
    }
  };

  return (
    // Modal, so that the list can be scrolled when the picker is in a dialog
    <Popover
      modal
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
    >
      <div className={cn("relative w-full", className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            className="w-full justify-between px-3 font-normal"
          >
            <span
              className={cn(
                "truncate",
                value ? "pr-6" : "text-muted-foreground"
              )}
            >
              {value ? getLabel(value) : placeholder}
            </span>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        {value && clearable && !disabled && (
          <button
            type="button"
            aria-label={`Clear ${getLabel(value)}`}
            onClick={() => onChange(null)}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-8 -translate-y-1/2 cursor-pointer rounded-sm p-1"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72">
        {header}
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="text-muted-foreground h-4 w-4 shrink-0" />
          <input
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={
              items.length > 0 ? optionId(active) : undefined
            }
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
            className="placeholder:text-muted-foreground h-10 w-full bg-transparent text-sm outline-none"
          />
          {isFetching && (
            <Loader2 className="text-muted-foreground h-4 w-4 shrink-0 animate-spin" />
          )}
        </div>

        <div
          id={listId}
          role="listbox"
          className="max-h-64 overflow-y-auto p-1"
        >
          {items.map((item, index) => {
            const isSelected = !!value && getKey(value) === getKey(item);
            const isDisabled = isItemDisabled?.(item) ?? false;
            return (
              <div
                key={getKey(item)}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={isDisabled}
                onMouseMove={() => setActive(index)}
                onClick={() => select(item)}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-2 py-2 text-sm",
                  isDisabled ? "opacity-50" : "cursor-pointer",
                  index === active && "bg-accent"
                )}
              >
                <div className="min-w-0 flex-1">{renderItem(item)}</div>
                {isSelected && <Check className="h-4 w-4 shrink-0" />}
              </div>
            );
          })}
          {items.length === 0 && !isFetching && (
            <p className="text-muted-foreground py-6 text-center text-sm">
              {error
                ? getApiErrorMessage(error, "Could not load the list")
                : "Nothing found"}
            </p>
          )}
        </div>
        {footer && <div className="border-t p-1">{footer(close)}</div>}
      </PopoverContent>
    </Popover>
  );
}

/** Two-line row used by all pickers. */
export function PickerRow({
  title,
  detail,
  aside,
}: {
  title: ReactNode;
  detail?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="truncate font-medium">{title}</div>
        {detail && (
          <div className="text-muted-foreground truncate text-xs">{detail}</div>
        )}
      </div>
      {aside && <div className="shrink-0 text-right text-xs">{aside}</div>}
    </div>
  );
}
