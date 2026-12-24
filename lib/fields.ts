import { format, parseISO } from "date-fns";
import {
  set,
  type FieldErrors,
  type FieldValues as HookFormValues,
  type Resolver,
} from "react-hook-form";
import {
  EMPTY,
  enumLabel,
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from "./format";

/**
 * One simple field of a record. A list of these drives the form inputs, their
 * validation, the request body and the detail page.
 */
export interface FieldDef {
  /** Name in the API request and response */
  name: string;
  label: string;
  type:
    | "text"
    | "email"
    | "textarea"
    | "integer"
    | "year"
    | "decimal"
    | "money"
    | "date"
    | "datetime"
    | "boolean"
    | "choice";
  required?: boolean;
  /** Exact length, shown with a counter */
  length?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  /** Must be more than zero */
  positive?: boolean;
  options?: readonly string[];
  unit?: string;
  uppercase?: boolean;
  /** Large buttons instead of a drop-down, for a few short answers */
  buttons?: boolean;
  /** What yes and no are called, for example Pass and Fail */
  answers?: readonly [yes: string, no: string];
  /** A date that has already come */
  notFuture?: boolean;
  /** Today or later */
  notPast?: boolean;
  /** Text that the API cannot empty again, for example because it is unique */
  permanent?: boolean;
}

/** Inputs hold text; an empty string means "no value". */
export type FieldTexts = Record<string, string>;

/** The local day of a point in time, as date inputs hold it */
export const dayOf = (time: string | Date) =>
  format(typeof time === "string" ? parseISO(time) : time, "yyyy-MM-dd");

/** Today as the API writes dates, in the time zone of the user */
export const today = () => dayOf(new Date());

/** The end of a day in the time zone of the user, for expiry and due dates */
export const endOfDay = (day: string) =>
  new Date(`${day}T23:59:59`).toISOString();

/** A point in time as date-time inputs hold it, in the user's time zone */
export const toDateTimeText = (time: string | Date) =>
  format(
    typeof time === "string" ? parseISO(time) : time,
    "yyyy-MM-dd'T'HH:mm"
  );

/**
 * A moment on the given day, for records that may not lie in the future. Today
 * allows for a clock that runs a little fast.
 */
export const momentOn = (day: string, now = new Date()) =>
  day === dayOf(now)
    ? new Date(now.getTime() - 60_000).toISOString()
    : new Date(`${day}T12:00:00`).toISOString();

const isNumeric = ({ type }: FieldDef) =>
  ["integer", "year", "decimal", "money"].includes(type);

const isText = ({ type }: FieldDef) =>
  ["text", "email", "textarea"].includes(type);

export const toTexts = (
  fields: readonly FieldDef[],
  data: object = {}
): FieldTexts =>
  Object.fromEntries(
    fields.map(({ name, type }) => {
      const value = (data as Record<string, unknown>)[name];
      if (value == null || value === "") return [name, ""];
      const text = String(value);
      return [name, type === "datetime" ? toDateTimeText(text) : text];
    })
  );

/** What is wrong with a field, or undefined. `initial` is the saved value. */
export function checkField(
  field: FieldDef,
  text: string,
  initial = ""
): string | undefined {
  const { label, min, max } = field;
  const value = text.trim();

  if (!value) {
    if (field.required) return `${label} is required`;
    // The API ignores empty values, so saving would silently keep the old one
    if (initial && (!isText(field) || field.permanent))
      return `${label} can be changed but not removed`;
    return undefined;
  }
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return `${label} must be a valid address`;
  if (field.notFuture && value > today())
    return `${label} cannot be in the future`;
  // A saved day may have passed in the meantime
  if (field.notPast && value < today() && value !== initial)
    return `${label} cannot be in the past`;
  if (field.length && value.length !== field.length)
    return `${label} must have exactly ${field.length} characters`;
  if (field.maxLength && value.length > field.maxLength)
    return `${label} can have at most ${field.maxLength} characters`;

  if (isNumeric(field)) {
    if (
      (field.type === "integer" || field.type === "year") &&
      !/^\d+$/.test(value)
    )
      return `${label} must be a whole number`;
    if (!/^\d+(\.\d{1,2})?$/.test(value))
      return `${label} must be a number, with at most 2 decimals`;
    const number = Number(value);
    if (field.positive && number <= 0) return `${label} must be more than 0`;
    if (min !== undefined && number < min)
      return `${label} must be at least ${min}`;
    if (max !== undefined && number > max)
      return `${label} must be at most ${max}`;
  }
}

/** Problems of all fields, keyed by form path ("values.name"). */
export const checkFields = (
  fields: readonly FieldDef[],
  values: FieldTexts,
  initial: FieldTexts = {}
): Record<string, string> =>
  Object.fromEntries(
    fields.flatMap((field) => {
      const problem = checkField(
        field,
        values[field.name] ?? "",
        initial[field.name]
      );
      return problem ? [[`values.${field.name}`, problem]] : [];
    })
  );

/**
 * The request body. For an existing record pass its `initial` texts: unchanged
 * fields are left out, unless `all` asks for the full record.
 */
export function toRequest(
  fields: readonly FieldDef[],
  values: FieldTexts,
  initial: FieldTexts = {},
  { all = false } = {}
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of fields) {
    const value = (values[field.name] ?? "").trim();
    const before = initial[field.name] ?? "";
    if (value === before && (!all || !value)) continue;
    if (isNumeric(field)) body[field.name] = Number(value);
    else if (field.type === "boolean") body[field.name] = value === "true";
    else if (field.type === "datetime" && value)
      body[field.name] = new Date(value).toISOString();
    else body[field.name] = value;
  }
  return body;
}

/** A saved value as people read it */
export function formatField(field: FieldDef, value: unknown): string {
  if (value == null || value === "") return EMPTY;
  switch (field.type) {
    case "money":
      return formatMoney(value as number);
    case "integer":
    case "decimal": {
      const text = formatNumber(value as number);
      if (field.unit === "%") return `${text}%`;
      return field.unit ? `${text} ${field.unit}` : text;
    }
    case "date":
      return formatDate(value as string);
    case "datetime":
      return formatDateTime(value as string);
    case "boolean":
      return (field.answers ?? ["Yes", "No"])[value ? 0 : 1];
    case "choice":
      return enumLabel(String(value));
    default:
      return String(value);
  }
}

/** Form validation from a function that returns problems by form path. */
export const problemsResolver =
  <T extends HookFormValues>(
    check: (values: T) => Record<string, string>
  ): Resolver<T> =>
  (values) => {
    const errors: FieldErrors<T> = {};
    for (const [path, message] of Object.entries(check(values))) {
      set(errors, path, { type: "validate", message });
    }
    return Object.keys(errors).length > 0
      ? { values: {}, errors }
      : { values, errors: {} };
  };
