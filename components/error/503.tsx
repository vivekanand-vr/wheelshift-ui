"use client";

import { CloudOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { ErrorPage } from "./ErrorPage";

interface Error503Props {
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
   * Retry action callback
   */
  onRetry?: () => void;

  /**
   * Estimated time until service is back
   */
  estimatedTime?: string;
}

/**
 * 503 Service Unavailable Error Page
 * Used when the service is temporarily unavailable
 */
export const Error503 = ({
  title = "Service Unavailable",
  description = "The service is temporarily unavailable due to maintenance or high load. Please try again in a few moments.",
  showRetryButton = true,
  onRetry,
  estimatedTime,
}: Error503Props) => {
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
      code={503}
      icon={CloudOff}
      tone="warning"
      title={title}
      description={description}
      detail={
        estimatedTime && (
          <p className="mt-2 text-sm font-medium">
            Estimated time: {estimatedTime}
          </p>
        )
      }
      actions={[
        showRetryButton && { label: "Try Again", onClick: handleRetry },
      ]}
    />
  );
};
