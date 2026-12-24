"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { FormServerError } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { applyServerErrors } from "@/lib/forms";
import { authApi } from "../api";
import { AuthLayout } from "./AuthLayout";
import { AuthHeader, AuthInput, AuthSubmit } from "./AuthParts";

export function ForgotPasswordFeature() {
  const [sentTo, setSentTo] = useState<string>();
  const form = useForm({ defaultValues: { email: "" } });

  const submit = async ({ email }: { email: string }) => {
    try {
      await authApi.forgotPassword(email.trim());
      setSentTo(email.trim());
    } catch (error) {
      applyServerErrors(form, error);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-8">
        {sentTo ? (
          // The same words for every address, so nobody learns who works here
          <div role="status">
            <AuthHeader
              title="Check your email"
              description={
                <>
                  If <span className="font-medium break-all">{sentTo}</span>{" "}
                  belongs to an account, a link to set a new password is on its
                  way. It works for 30 minutes.
                </>
              }
            />
          </div>
        ) : (
          <>
            <AuthHeader
              title="Forgot your password?"
              description="Enter your email and we send you a link to set a new one"
            />
            <Form {...form}>
              <form
                noValidate
                onSubmit={form.handleSubmit(submit)}
                className="space-y-6"
              >
                <FormServerError />
                <FormField
                  control={form.control}
                  name="email"
                  rules={{
                    validate: (email) =>
                      /^\S+@\S+\.\S+$/.test(email.trim()) ||
                      "Please enter a valid email address",
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <AuthInput
                          icon={Mail}
                          type="email"
                          autoComplete="email"
                          placeholder="name@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <AuthSubmit
                  pending={form.formState.isSubmitting}
                  pendingLabel="Sending..."
                >
                  Send link
                </AuthSubmit>
              </form>
            </Form>
          </>
        )}
        <Button variant="link" className="h-auto p-0 text-blue-600" asChild>
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </AuthLayout>
  );
}
