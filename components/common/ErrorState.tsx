import { AlertCircle, RefreshCw, SearchX, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiErrorInfo, getApiErrorMessage } from "@/lib/api";
import { EmptyState } from "./EmptyState";

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  /** What failed to load, for example "cars" */
  noun?: string;
}

/** Shown in place of content that could not be loaded. */
export function ErrorState({
  error,
  onRetry,
  noun = "this page",
}: ErrorStateProps) {
  const { status, requestId } = getApiErrorInfo(error);

  if (status === 403) {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-10 w-10" />}
        title="No access"
        description={`You don't have access to ${noun}. Ask your administrator if you need it.`}
      />
    );
  }

  if (status === 404) {
    return (
      <EmptyState
        icon={<SearchX className="h-10 w-10" />}
        title="Not found"
        description="This record no longer exists."
      />
    );
  }

  return (
    <EmptyState
      icon={<AlertCircle className="text-destructive h-10 w-10" />}
      title={`Could not load ${noun}`}
      description={getApiErrorMessage(error, "Something went wrong.")}
      action={
        <div className="space-y-3">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw />
              Retry
            </Button>
          )}
          {requestId && (
            <p className="text-muted-foreground text-xs">
              Request ID: <span className="font-mono">{requestId}</span>
            </p>
          )}
        </div>
      }
    />
  );
}
