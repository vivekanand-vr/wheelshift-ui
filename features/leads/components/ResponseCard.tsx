"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { toastApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useSetLeadStatus, useUpdateLead } from "../api";
import type { Lead } from "../types";

/** The answer to the client: written while in progress, read-only at the end */
export function ResponseCard({ lead }: { lead: Lead }) {
  const { status, response: saved = "", responseDate } = lead;
  const mayEdit = !!lead.allowedActions?.includes("EDIT");
  const mayStart = lead.allowedActions?.includes("CHANGE_STATUS:IN_PROGRESS");
  const [text, setText] = useState(saved);
  const [confirming, setConfirming] = useState(false);
  const update = useUpdateLead(lead);
  const setStatus = useSetLeadStatus(lead.id);

  const isChanged = text.trim() !== saved.trim();
  const isWriting = mayEdit && status !== "OPEN";
  useUnsavedWarning(isWriting && isChanged && !update.isPending);

  const save = async (next?: "RESPONDED") => {
    try {
      await update.mutateAsync({
        response: text.trim(),
        ...(next && { status: next }),
      });
    } catch (error) {
      toastApiError(error, "Could not save the response");
    }
    setConfirming(false);
  };

  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Response</h2>
        {saved && responseDate && (
          <p className="text-muted-foreground text-xs">
            Written {formatDateTime(responseDate)}
          </p>
        )}
      </div>

      {isWriting ? (
        <>
          <Textarea
            aria-label="Response"
            rows={5}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="What you told the client"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              disabled={
                !isChanged ||
                update.isPending ||
                // An answered lead must keep an answer
                (status === "RESPONDED" && !text.trim())
              }
              onClick={() => save()}
            >
              Save response
            </Button>
            {status === "IN_PROGRESS" && (
              <Button
                disabled={!text.trim() || update.isPending}
                onClick={() => setConfirming(true)}
              >
                Mark responded
              </Button>
            )}
          </div>
        </>
      ) : saved ? (
        <p className="text-sm break-words whitespace-pre-line">{saved}</p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            {mayStart
              ? "Start working on this lead to write a response."
              : "No response yet"}
          </p>
          {mayStart && (
            <Button
              variant="outline"
              disabled={setStatus.isPending}
              onClick={() => setStatus.mutate("IN_PROGRESS")}
            >
              Start working
            </Button>
          )}
        </div>
      )}

      <ConfirmationDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="default"
        title="Mark as responded?"
        description="You will no longer be able to convert this lead to a reservation. The vehicle itself can still be reserved."
        confirmText="Mark responded"
        isLoading={update.isPending}
        onConfirm={() => save("RESPONDED")}
      />
    </Card>
  );
}
