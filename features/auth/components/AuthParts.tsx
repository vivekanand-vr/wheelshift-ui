"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, Loader2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

/** Heading of a page without a session */
export function AuthHeader({
  title,
  description,
}: {
  title: string;
  description: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <Typography variant="h1" className="text-foreground text-4xl font-bold">
        {title}
      </Typography>
      <Typography variant="muted" className="text-base">
        {description}
      </Typography>
    </div>
  );
}

/** The large input of these pages, with an icon in front */
export function AuthInput({
  icon: Icon,
  className,
  ...props
}: ComponentProps<typeof Input> & { icon: LucideIcon }) {
  return (
    <div className="relative">
      <Icon className="text-muted-foreground absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
      <Input
        className={cn(
          "h-12 border-2 pl-10 text-base transition-colors focus:border-blue-500",
          className
        )}
        {...props}
      />
    </div>
  );
}

export function AuthSubmit({
  pending,
  pendingLabel,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      className="h-12 w-full bg-blue-600 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-blue-700 hover:shadow-xl"
      disabled={pending}
    >
      {pending && <Loader2 className="h-5 w-5 animate-spin" />}
      {pending ? pendingLabel : children}
    </Button>
  );
}

/** A password that can be shown, to check what was typed */
export function PasswordInput({
  large,
  className,
  ...props
}: ComponentProps<typeof Input> & {
  /** As on the pages without a session */
  large?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Hide password" : "Show password";
  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(
          "pr-10",
          large && "h-12 border-2 text-base focus:border-blue-500",
          className
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute top-1/2 right-1 -translate-y-1/2"
        title={label}
        aria-label={label}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
