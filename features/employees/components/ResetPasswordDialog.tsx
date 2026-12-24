"use client";

import { useForm } from "react-hook-form";
import { FormDialog } from "@/components/common";
import {
  checkNewPassword,
  NewPasswordFields,
  type NewPassword,
} from "@/features/auth";
import { applyServerErrors } from "@/lib/forms";
import { useResetPassword, type Employee } from "../api";

interface ResetPasswordDialogProps {
  employee: Employee;
  onClose: () => void;
}

export function ResetPasswordDialog({
  employee,
  onClose,
}: ResetPasswordDialogProps) {
  const { mutateAsync } = useResetPassword(employee.id);
  const form = useForm<NewPassword>({
    defaultValues: { newPassword: "", confirmation: "" },
    resolver: (values) => {
      const errors = checkNewPassword(values);
      return Object.keys(errors).length > 0
        ? { values: {}, errors }
        : { values, errors: {} };
    },
  });

  return (
    <FormDialog
      form={form}
      onSubmit={async ({ newPassword }) => {
        try {
          await mutateAsync(newPassword);
          onClose();
        } catch (error) {
          applyServerErrors(form, error);
        }
      }}
      onClose={onClose}
      title="Reset password"
      description={`${employee.name} is signed out everywhere and signs in with the new password. Give it to them in person.`}
      submitLabel="Set password"
    >
      <NewPasswordFields />
    </FormDialog>
  );
}
