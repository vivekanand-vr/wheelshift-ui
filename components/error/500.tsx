"use client";

import { ServerCrash } from "lucide-react";
import { useRouter } from "next/navigation";
import { ErrorPage, type ErrorAction } from "./ErrorPage";

interface Error500Props {
  /**
   * Custom title for the error page
   */
  title?: string;

  /**
   * Custom description for the error page
   */
  description?: string;

  /**
   * Show retry button (default: true)
   */
  showRetryButton?: boolean;

  /**
   * Show home button (default: true)
   */
  showHomeButton?: boolean;

  /**
   * Retry action callback
   */
  onRetry?: () => void;

  /**
   * Custom action button
   */
  customAction?: ErrorAction;
}

/**
 * 500 Internal Server Error Page
 * Used when a server error occurs
 */
export const Error500 = ({
  title = "Server Error",
  description = "Something went wrong on our end. We're working to fix the issue. Please try again later.",
  showRetryButton = true,
  showHomeButton = true,
  onRetry,
  customAction,
}: Error500Props) => {
  const router = useRouter();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
  };

  return (
    <ErrorPage
      code={500}
      icon={ServerCrash}
      tone="danger"
      title={title}
      description={description}
      actions={[
        showRetryButton && { label: "Try Again", onClick: handleRetry },
        showHomeButton && {
          label: "Go to Dashboard",
          onClick: () => router.push("/dashboard"),
        },
        customAction,
      ]}
    />
  );
};
