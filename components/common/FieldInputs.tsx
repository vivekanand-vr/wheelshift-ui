"use client";

import { useId, type Ref } from "react";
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
import { today, type FieldDef, type FieldTexts } from "@/lib/fields";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

const NOT_SET = "__not_set__";
const optionsOf = ({ type, options = [], answers }: FieldDef) =>
  type === "boolean"
    ? [
        { value: "true", label: answers?.[0] ?? "Yes" },
        { value: "false", label: answers?.[1] ?? "No" },
      ]
    : options.map((value) => ({ value, label: enumLabel(value) }));

interface ChoiceButtonsProps {
  field: FieldDef;
  value: string;
  onChange: (value: string) => void;
  /** Whether a second click takes the answer back */
  clearable: boolean;
  inputRef: Ref<HTMLInputElement>;
}

/** One tap per answer, with targets large enough for a phone in the yard. */
function ChoiceButtons({
  field,
  value,
  onChange,
  clearable,
  inputRef,
  ...aria
}: ChoiceButtonsProps) {
  const name = useId();
  const options = optionsOf(field);
  return (
    <div
      {...aria}
      role="radiogroup"
      aria-label={field.label}
      className="@container"
    >
      <div
        className={cn(
          "gap-2",
          options.length > 4 ? "flex flex-wrap" : "grid grid-cols-2",
          options.length > 2 && options.length <= 4 && "@xs:grid-cols-4"
        )}
      >
        {options.map((option, index) => (
          <label
            key={option.value}
            className="border-input bg-card hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-ring/50 relative flex min-h-11 cursor-pointer items-center justify-center rounded-md border px-2 text-sm font-medium shadow-xs transition-colors has-focus-visible:ring-[3px]"
          >
            <input
              ref={index === 0 ? inputRef : undefined}
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              onClick={() => {
                if (clearable && value === option.value) onChange("");
              }}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}

/** The inputs of a field list. The form must keep them under `values`. */
export function FieldInputs({
  fields,
  columns = "auto",
}: {
  fields: readonly FieldDef[];
  /** `auto`: as many as there is room for, up to three */
  columns?: 1 | "auto";
}) {
  const { control, formState } = useFormContext<{ values: FieldTexts }>();
  const initial = formState.defaultValues?.values;

  return (
    <div className="@container">
      <div
        className={cn(
          "grid items-start gap-x-4 gap-y-5",
          columns === "auto" &&
            "@md:grid-cols-2 @4xl:has-[>:nth-child(3)]:grid-cols-3"
        )}
      >
        {fields.map((field) => (
          <FormField
            key={field.name}
            control={control}
            name={`values.${field.name}`}
            render={({ field: { value, onChange, ...input } }) => (
              <FormItem
                className={cn(field.type === "textarea" && "col-span-full")}
              >
                <FormLabel>
                  <span>
                    {field.label}
                    {field.required && (
                      <span aria-hidden className="text-destructive">
                        *
                      </span>
                    )}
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
                {field.buttons ? (
                  <FormControl>
                    <ChoiceButtons
                      field={field}
                      value={value}
                      onChange={onChange}
                      clearable={!initial?.[field.name]}
                      inputRef={input.ref}
                    />
                  </FormControl>
                ) : field.type === "boolean" || field.type === "choice" ? (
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
                      {optionsOf(field).map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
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
                        type={
                          field.type === "datetime"
                            ? "datetime-local"
                            : field.type === "date" || field.type === "email"
                              ? field.type
                              : "text"
                        }
                        inputMode={
                          field.type === "integer" || field.type === "year"
                            ? "numeric"
                            : field.type === "decimal" || field.type === "money"
                              ? "decimal"
                              : undefined
                        }
                        maxLength={field.length}
                        min={field.notPast ? today() : undefined}
                        max={field.notFuture ? today() : undefined}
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
    </div>
  );
}
