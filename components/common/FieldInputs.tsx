"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef, FieldTexts } from "@/lib/fields";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

const NOT_SET = "__not_set__";
const BOOLEAN_OPTIONS = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

/** The inputs of a field list. The form must keep them under `values`. */
export function FieldInputs({
  fields,
  className,
}: {
  fields: readonly FieldDef[];
  className?: string;
}) {
  const { control, formState } = useFormContext<{ values: FieldTexts }>();
  const initial = formState.defaultValues?.values;

  return (
    <div className={cn("grid items-start gap-4 sm:grid-cols-2", className)}>
      {fields.map((field) => (
        <FormField
          key={field.name}
          control={control}
          name={`values.${field.name}`}
          render={({ field: { value, onChange, ...input } }) => (
            <FormItem
              className={cn(field.type === "textarea" && "sm:col-span-2")}
            >
              <FormLabel>
                <span>
                  {field.label}
                  {field.required && <span aria-hidden>*</span>}
                </span>
                {field.unit && (
                  <span className="text-muted-foreground font-normal">
                    ({field.unit})
                  </span>
                )}
                {field.length && (
                  <span className="text-muted-foreground ml-auto font-normal tabular-nums">
                    {value.length} / {field.length}
                  </span>
                )}
              </FormLabel>
              {field.type === "boolean" || field.type === "choice" ? (
                <Select
                  value={value || NOT_SET}
                  onValueChange={(next) =>
                    onChange(next === NOT_SET ? "" : next)
                  }
                >
                  <FormControl>
                    <SelectTrigger
                      ref={input.ref}
                      onBlur={input.onBlur}
                      className="w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {/* A saved choice can be changed but not removed */}
                    {!initial?.[field.name] && (
                      <SelectItem value={NOT_SET}>
                        {field.required ? "Select…" : "Not set"}
                      </SelectItem>
                    )}
                    {field.type === "boolean"
                      ? BOOLEAN_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      : field.options?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {enumLabel(option)}
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>
              ) : (
                <FormControl>
                  {field.type === "textarea" ? (
                    <Textarea
                      {...input}
                      value={value}
                      onChange={onChange}
                      rows={4}
                    />
                  ) : (
                    <Input
                      {...input}
                      type={field.type === "date" ? "date" : "text"}
                      inputMode={
                        field.type === "integer" || field.type === "year"
                          ? "numeric"
                          : field.type === "decimal" || field.type === "money"
                            ? "decimal"
                            : undefined
                      }
                      maxLength={field.length}
                      autoComplete="off"
                      className={cn(field.uppercase && "font-mono")}
                      value={value}
                      onChange={(event) =>
                        onChange(
                          field.uppercase
                            ? event.target.value.toUpperCase()
                            : event.target.value
                        )
                      }
                    />
                  )}
                </FormControl>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  );
}
