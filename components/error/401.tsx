"use client";

import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { ErrorPage, type ErrorAction } from "./ErrorPage";

interface Error401Props {
  /**
   * Custom title for the error page
   */
  title?: string;

  /**
   * Custom description for the error page
   */
  description?: string;

  /**
   * Show login button (default: true)
   */
  showLoginButton?: boolean;

  /**
   * Show home button (default: true)
   */
  showHomeButton?: boolean;

  /**
   * Custom action button
   */
  customAction?: ErrorAction;
}

/**
 * 401 Unauthorized Error Page
 * Used when user needs to authenticate to access a resource
 */
export const Error401 = ({
  title = "Authentication Required",
  description = "You need to be logged in to access this resource. Please log in to continue.",
  showLoginButton = true,
  showHomeButton = false,
  customAction,
}: Error401Props) => {
  const router = useRouter();

  return (
    <ErrorPage
      code={401}
      icon={Lock}
      tone="warning"
      title={title}
      description={description}
      actions={[
        showLoginButton && {
          label: "Go to Login",
          onClick: () => router.push("/login"),
        },
        showHomeButton && { label: "Go Home", onClick: () => router.push("/") },
        customAction,
      ]}
    />
  );
};
