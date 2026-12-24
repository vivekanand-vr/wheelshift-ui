"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormServerError } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { getApiErrorInfo } from "@/lib/api";
import { applyServerErrors } from "@/lib/forms";
import { authApi } from "../api";
import { useEndSession } from "../hooks";
import { checkNewPassword, type NewPassword } from "../validations/passwords";
import { AuthLayout } from "./AuthLayout";
import { AuthHeader, AuthSubmit } from "./AuthParts";
import { NewPasswordFields } from "./NewPasswordFields";

interface SetPasswordFeatureProps {
  /** Opened from an invitation instead of "Forgot password?" */
  invited?: boolean;
}

/** Where the links in the emails lead */
export function SetPasswordFeature({ invited }: SetPasswordFeatureProps) {
  const token = useSearchParams().get("token");
  const [isUsable, setUsable] = useState(!!token);
  const endSession = useEndSession();
  const form = useForm<NewPassword>({
    defaultValues: { newPassword: "", confirmation: "" },
    resolver: (values) => {
      const errors = checkNewPassword(values);
      return Object.keys(errors).length > 0
        ? { values: {}, errors }
        : { values, errors: {} };
    },
  });

  const submit = async ({ newPassword }: NewPassword) => {
    try {
      await authApi.resetPassword(token!, newPassword);
      // The API has signed out every device, so a session here is over too
      endSession();
      toast.success("Password saved. You can sign in now.");
    } catch (error) {
      if (getApiErrorInfo(error).code === "INVALID_RESET_TOKEN")
        setUsable(false);
      else applyServerErrors(form, error);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-8">
        {isUsable ? (
          <>
            <AuthHeader
              title={invited ? "Welcome" : "Reset your password"}
              description={
                invited
                  ? "Set your password to start using WheelShift"
                  : "It takes the place of the old one on all your devices"
              }
            />
            <Form {...form}>
              <form
                noValidate
                onSubmit={form.handleSubmit(submit)}
                className="space-y-6"
              >
                <FormServerError />
                <NewPasswordFields large />
                <AuthSubmit
                  pending={form.formState.isSubmitting}
                  pendingLabel="Saving..."
                >
                  Save password
                </AuthSubmit>
              </form>
            </Form>
          </>
        ) : (
          <div role="alert">
            <AuthHeader
              title="This link no longer works"
              description={
                invited
                  ? "It has expired or was used already. Ask your administrator for a new invitation."
                  : "It has expired or was used already. Links work once, for 30 minutes."
              }
            />
          </div>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {!isUsable && !invited && (
            <Button variant="link" className="h-auto p-0 text-blue-600" asChild>
              <Link href="/forgot-password">Send a new link</Link>
            </Button>
          )}
          <Button variant="link" className="h-auto p-0 text-blue-600" asChild>
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
