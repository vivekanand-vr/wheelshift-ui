"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { NewPassword } from "../validations/passwords";
import { PasswordInput } from "./AuthParts";

/** The new password, twice */
export function NewPasswordFields({ large }: { large?: boolean }) {
  const { control } = useFormContext<NewPassword>();
  return (
    <>
      <FormField
        control={control}
        name="newPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>New password</FormLabel>
            <FormControl>
              <PasswordInput
                large={large}
                autoComplete="new-password"
                {...field}
              />
            </FormControl>
            <FormDescription>At least 8 characters</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="confirmation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Repeat the new password</FormLabel>
            <FormControl>
              <PasswordInput
                large={large}
                autoComplete="new-password"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
