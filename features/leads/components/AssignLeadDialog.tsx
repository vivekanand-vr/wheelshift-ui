"use client";

import { AssignDialog } from "@/components/pickers";
import { useAssignLead } from "../api";
import type { Lead } from "../types";

interface AssignLeadDialogProps {
  lead: Lead;
  onClose: () => void;
}

export function AssignLeadDialog({ lead, onClose }: AssignLeadDialogProps) {
  const { mutateAsync, isPending } = useAssignLead(lead.id);
  return (
    <AssignDialog
      title="Assign lead"
      description="The new owner of the lead gets a notification"
      current={{
        id: lead.assignedEmployeeId,
        name: lead.assignedEmployeeName,
      }}
      isPending={isPending}
      onAssign={async (employee) => employee && mutateAsync(employee)}
      onClose={onClose}
    />
  );
}
