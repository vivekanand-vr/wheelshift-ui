"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ActionBar,
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  FileList,
  MaybeLink,
  StatusBadge,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useClient } from "@/features/clients/api";
import { ContactButtons } from "@/features/clients/components/ContactButtons";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { summaryKind } from "@/features/vehicles/utils";
import { toastApiError } from "@/lib/api";
import { vehiclePath } from "@/lib/constants/vehicles";
import { enumLabel, formatDateTime, formatMoney } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import {
  useDeleteLead,
  useLead,
  useLeadScore,
  useSetLeadStatus,
  useUpdateLead,
} from "../api";
import type { Lead, LeadStatus } from "../types";
import { followUpShortcuts, SCORE_PARTS } from "../utils";
import { AssignLeadDialog } from "./AssignLeadDialog";
import { FollowUpDate } from "./FollowUpDate";
import { EditLeadDialog } from "./LeadFormDialog";
import { ResponseCard } from "./ResponseCard";
import { ScoreBadge } from "./ScoreBadge";

function SideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="gap-3 p-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

function ClientCard({ lead }: { lead: Lead }) {
  const { data: client } = useClient(lead.clientId);
  return (
    <SideCard title="Client">
      <MaybeLink
        href={`/clients/${lead.clientId}`}
        className="-mx-2 rounded-md px-2 py-1"
      >
        <p className="font-medium">{lead.clientName}</p>
        <p className="text-muted-foreground text-sm break-all">
          {[client?.phone, lead.clientEmail].filter(Boolean).join(", ")}
        </p>
      </MaybeLink>
      <div className="flex flex-wrap gap-2">
        <ContactButtons phone={client?.phone} email={lead.clientEmail} />
      </div>
    </SideCard>
  );
}

function VehicleCard({ vehicle }: { vehicle: Lead["vehicle"] }) {
  if (!vehicle?.id) return null;
  return (
    <SideCard title="Vehicle">
      <MaybeLink
        href={vehiclePath(summaryKind(vehicle), vehicle.id)}
        className="-mx-2 rounded-md px-2 py-1"
      >
        <VehicleSummaryCell vehicle={vehicle} />
      </MaybeLink>
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">
          {formatMoney(vehicle.sellingPrice)}
        </span>
        <StatusBadge status={vehicle.status} />
      </div>
    </SideCard>
  );
}

function FollowUpCard({ lead }: { lead: Lead }) {
  const update = useUpdateLead(lead);
  const mayEdit = lead.allowedActions?.includes("EDIT");
  return (
    <SideCard title="Next contact">
      <p className="text-sm">
        {lead.followUpDate ? (
          <FollowUpDate lead={lead} />
        ) : (
          <span className="text-muted-foreground">Not planned</span>
        )}
      </p>
      {mayEdit && (
        <div className="flex flex-wrap gap-2">
          {followUpShortcuts().map(({ label, date }) => (
            <Button
              key={label}
              variant="outline"
              size="sm"
              disabled={update.isPending || lead.followUpDate === date}
              onClick={() =>
                update.mutate(
                  { followUpDate: date },
                  {
                    onError: (error) =>
                      toastApiError(error, "Could not change the date"),
                  }
                )
              }
            >
              {label}
            </Button>
          ))}
        </div>
      )}
    </SideCard>
  );
}

function ScoreCard({ id }: { id: number }) {
  const can = useCan();
  const { data: score } = useLeadScore(id, can("lead-scoring:read"));
  if (!score) return null; // the AI service is off
  return (
    <SideCard title="Score">
      <div>
        <ScoreBadge score={score} />
      </div>
      {SCORE_PARTS.map(({ key, label, max }) => {
        const points = score.breakdown?.[key] ?? 0;
        return (
          <div key={key} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>{label}</span>
              <span className="text-muted-foreground tabular-nums">
                {points} of {max}
              </span>
            </div>
            <Progress
              value={(points / max) * 100}
              aria-label={label}
              className="h-1.5"
            />
          </div>
        );
      })}
    </SideCard>
  );
}

const NOTES: Record<string, string> = {
  RESPONDED: "Answered leads cannot be converted to a reservation.",
  CLOSED: "Closed: this lead can no longer be changed.",
};

export function LeadDetail({ id }: { id: number }) {
  const router = useRouter();
  const { data: lead, error, refetch } = useLead(id);
  const setStatus = useSetLeadStatus(id);
  const remove = useDeleteLead(id);
  const [dialog, setDialog] = useState<
    "edit" | "assign" | "delete" | "close" | "respond"
  >();
  const close = () => setDialog(undefined);

  if (!lead) {
    return (
      <Container>
        <BackLink href="/leads" label="Leads" />
        {error ? (
          <ErrorState
            error={error}
            noun="this lead"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }

  const changeStatus = (status: string) => {
    // There is no way back from these
    if (status === "CLOSED") setDialog("close");
    else if (status === "RESPONDED") setDialog("respond");
    else setStatus.mutate(status as LeadStatus);
  };
  const confirmStatus = async (status: LeadStatus) => {
    await setStatus.mutateAsync(status).catch(() => {}); // see the toast
    close();
  };

  const note = NOTES[lead.status ?? ""];
  const attachments = (lead.attachmentFileIds ?? []).map((fileId, index) => ({
    fileId,
    url: lead.attachmentFileUrls?.[index],
  }));

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href="/leads" label="Leads" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {lead.clientName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <StatusBadge status={lead.status} />
              {lead.inquiryType && <span>{enumLabel(lead.inquiryType)}</span>}
              <span className="text-muted-foreground">
                {formatDateTime(lead.createdAt)}
              </span>
              <span className="text-muted-foreground">
                {lead.assignedEmployeeName
                  ? `Assigned to ${lead.assignedEmployeeName}`
                  : "Unassigned"}
              </span>
            </div>
          </div>
          <ActionBar
            allowedActions={lead.allowedActions}
            disabled={setStatus.isPending}
            handlers={{
              ASSIGN: () => setDialog("assign"),
              EDIT: () => setDialog("edit"),
              DELETE: () => setDialog("delete"),
            }}
            onChangeStatus={changeStatus}
          />
        </div>
        {note && <p className="text-muted-foreground mt-3 text-sm">{note}</p>}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Message</h2>
            {lead.message ? (
              <p className="text-sm break-words whitespace-pre-line">
                {lead.message}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">No message</p>
            )}
          </Card>
          {/* Starts again from the saved text after each save */}
          <ResponseCard key={`${lead.status}-${lead.response}`} lead={lead} />
          {attachments.length > 0 && (
            <Card className="gap-0 overflow-hidden p-0">
              <h2 className="px-5 py-4 font-semibold">Attachments</h2>
              <div className="border-t">
                <FileList files={attachments} />
              </div>
            </Card>
          )}
        </div>
        <div className="space-y-4">
          <ClientCard lead={lead} />
          <VehicleCard vehicle={lead.vehicle} />
          <FollowUpCard lead={lead} />
          <ScoreCard id={id} />
        </div>
      </div>

      {dialog === "edit" && <EditLeadDialog lead={lead} onClose={close} />}
      {dialog === "assign" && <AssignLeadDialog lead={lead} onClose={close} />}
      <ConfirmationDialog
        open={dialog === "close"}
        onClose={close}
        variant="default"
        title="Close this lead?"
        description="A closed lead can no longer be changed or opened again."
        confirmText="Close lead"
        isLoading={setStatus.isPending}
        onConfirm={() => confirmStatus("CLOSED")}
      />
      <ConfirmationDialog
        open={dialog === "respond"}
        onClose={close}
        variant="default"
        title="Mark as responded?"
        description="You will no longer be able to convert this lead to a reservation. The vehicle itself can still be reserved."
        confirmText="Mark responded"
        isLoading={setStatus.isPending}
        onConfirm={() => confirmStatus("RESPONDED")}
      />
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this lead?"
        description={`The lead of ${lead.clientName} is removed for good. This cannot be undone.`}
        confirmText="Delete lead"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace("/leads");
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
