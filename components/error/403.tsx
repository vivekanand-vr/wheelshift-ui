"use client";

import { ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { ErrorPage, type ErrorAction } from "./ErrorPage";

interface Error403Props {
  /**
   * Custom title for the error page
   */
  title?: string;

  /**
   * Custom description for the error page
   */
  description?: string;

  /**
   * Show back button (default: true)
   */
  showBackButton?: boolean;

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
 * 403 Forbidden Error Page
 * Used when user doesn't have permission to access a resource
 */
export const Error403 = ({
  title = "Access Denied",
  description = "You don't have permission to access this resource. Please contact your administrator if you believe this is an error.",
  showBackButton = true,
  showHomeButton = true,
  customAction,
}: Error403Props) => {
  const router = useRouter();

  return (
    <ErrorPage
      code={403}
      icon={ShieldAlert}
      tone="danger"
      title={title}
      description={description}
      actions={[
        showHomeButton && {
          label: "Go to Dashboard",
          onClick: () => router.push("/dashboard"),
        },
        showBackButton && { label: "Go Back", onClick: () => router.back() },
        customAction,
      ]}
    />
  );
};
