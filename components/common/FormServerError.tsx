"use client";

import { AlertCircle } from "lucide-react";
import { useFormState } from "react-hook-form";

/** The form-level message of a failed submit. See `applyServerErrors`. */
export function FormServerError() {
  const { errors } = useFormState();
  const message = errors.root?.server?.message;
  if (!message) return null;

  return (
    <div
      role="alert"
      className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
