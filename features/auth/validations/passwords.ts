import type { FieldError } from "react-hook-form";

export interface NewPassword {
  newPassword: string;
  confirmation: string;
}

const problem = (message: string): FieldError => ({ type: "check", message });

/** Same limits as the API. Spaces count, so nothing is trimmed. */
export function checkNewPassword({ newPassword, confirmation }: NewPassword) {
  const errors: Partial<Record<keyof NewPassword, FieldError>> = {};
  if (newPassword.length < 8)
    errors.newPassword = problem("Use at least 8 characters");
  else if (newPassword.length > 128)
    errors.newPassword = problem("Use at most 128 characters");
  if (newPassword !== confirmation)
    errors.confirmation = problem("The passwords do not match");
  return errors;
}
