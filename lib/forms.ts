import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { getApiErrorInfo, getApiErrorMessage } from "@/lib/api";

/**
 * Shows a failed submit in the form: each `errors[]` entry under its field,
 * anything else as a form-level message (`<FormServerError />`).
 *
 * `fieldByCode` places business errors that name no field, for example
 * `{ DUPLICATE_RESOURCE: "email" }`.
 */
export function applyServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: unknown,
  fieldByCode: Partial<Record<string, Path<T>>> = {}
): void {
  const { code, fieldErrors } = getApiErrorInfo(error);
  const known = form.getValues();
  const rest: string[] = [];
  let focused = false;

  const setFieldError = (field: Path<T>, message: string) => {
    form.setError(
      field,
      { type: "server", message },
      { shouldFocus: !focused }
    );
    focused = true;
  };

  for (const { field, message } of fieldErrors) {
    if (field in known) setFieldError(field as Path<T>, message);
    else if (known.values && field in known.values)
      // Forms built from field lists keep their inputs under `values`
      setFieldError(`values.${field}` as Path<T>, message);
    else rest.push(message);
  }

  if (fieldErrors.length === 0) {
    const message = getApiErrorMessage(error, "Could not save. Try again.");
    const field = code ? fieldByCode[code] : undefined;
    if (field) setFieldError(field, message);
    else rest.push(message);
  }

  if (rest.length > 0) {
    form.setError("root.server", { type: "server", message: rest.join(". ") });
  }
}
