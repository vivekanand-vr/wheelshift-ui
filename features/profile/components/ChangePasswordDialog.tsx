"use client";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialog } from "@/components/common";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  checkNewPassword,
  NewPasswordFields,
  PasswordInput,
  type NewPassword,
} from "@/features/auth";
import { authApi } from "@/features/auth/api";
import { applyServerErrors } from "@/lib/forms";

interface FormValues extends NewPassword {
  currentPassword: string;
}

export function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const form = useForm<FormValues>({
    defaultValues: { currentPassword: "", newPassword: "", confirmation: "" },
    resolver: (values) => {
      const errors = {
        ...(!values.currentPassword && {
          currentPassword: { type: "check", message: "Required" },
        }),
        ...checkNewPassword(values),
      };
      return Object.keys(errors).length > 0
        ? { values: {}, errors }
        : { values, errors: {} };
    },
  });

  const submit = async ({ currentPassword, newPassword }: FormValues) => {
    try {
      await authApi.changePassword(currentPassword, newPassword);
      toast.success("Password changed. Other devices are signed out.");
      onClose();
    } catch (error) {
      applyServerErrors(form, error, {
        INVALID_CURRENT_PASSWORD: "currentPassword",
        PASSWORD_UNCHANGED: "newPassword",
      });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      title="Change password"
      description="You stay signed in here; all other devices are signed out"
      submitLabel="Change password"
    >
      <FormField
        control={form.control}
        name="currentPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Current password</FormLabel>
            <FormControl>
              <PasswordInput autoComplete="current-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <NewPasswordFields />
    </FormDialog>
  );
}
