"use client";

import { FileQuestion } from "lucide-react";
import { useRouter } from "next/navigation";
import { ErrorPage, type ErrorAction } from "./ErrorPage";

interface Error404Props {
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
 * 404 Not Found Error Page
 * Used when a page or resource cannot be found
 */
export const Error404 = ({
  title = "Page Not Found",
  description = "The page you're looking for doesn't exist or has been moved. Please check the URL or return to the dashboard.",
  showBackButton = true,
  showHomeButton = true,
  customAction,
}: Error404Props) => {
  const router = useRouter();

  return (
    <ErrorPage
      code={404}
      icon={FileQuestion}
      tone="info"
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
