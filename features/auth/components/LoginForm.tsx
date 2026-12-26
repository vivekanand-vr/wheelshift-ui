"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { FormServerError } from "@/components/common";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { getApiErrorMessage } from "@/lib/api";
import { useAuth } from "../hooks";
import type { LoginFormData } from "../types";
import { AuthHeader, AuthInput, AuthSubmit } from "./AuthParts";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const { login, isLoading } = useAuth();

  const onSubmit = async (data: LoginFormData) => {
    // Clear any previous errors
    form.clearErrors("root");

    // Attempt login
    const result = await login(
      {
        email: data.email,
        password: data.password,
      },
      onSuccess
    );

    // Handle error by setting form error
    if (!result.success) {
      form.setError("root", {
        type: "manual",
        message: getApiErrorMessage(
          result.error,
          "Could not sign in. Please try again."
        ),
      });
    }
  };

  return (
    <div className="space-y-8">
      <AuthHeader
        title="Welcome back"
        description="Sign in to continue to your account"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormServerError />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link
                    href="/forgot-password"
                    className="text-link rounded-sm text-sm font-medium underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <AuthInput
                    icon={Lock}
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <AuthSubmit pending={isLoading} pendingLabel="Signing in…">
            Sign In
          </AuthSubmit>
        </form>
      </Form>
    </div>
  );
}
