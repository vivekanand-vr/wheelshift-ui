import { Button } from "@/components/ui/button";

interface DateShortcutsProps {
  shortcuts: { label: string; date: string }[];
  onSelect: (date: string) => void;
  /** The current date; its button does nothing */
  value?: string;
  disabled?: boolean;
}

/** Common dates as one tap each, for example "Tomorrow" */
export function DateShortcuts({
  shortcuts,
  onSelect,
  value,
  disabled,
}: DateShortcutsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {shortcuts.map(({ label, date }) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || date === value}
          onClick={() => onSelect(date)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
