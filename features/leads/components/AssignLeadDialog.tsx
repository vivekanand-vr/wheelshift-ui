"use client";

import { useState } from "react";
import { EmployeePicker, type EmployeeOption } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useAssignLead } from "../api";
import type { Lead } from "../types";

interface AssignLeadDialogProps {
  lead: Lead;
  onClose: () => void;
}

export function AssignLeadDialog({ lead, onClose }: AssignLeadDialogProps) {
  const { assignedEmployeeId: currentId, assignedEmployeeName } = lead;
  const [employee, setEmployee] = useState<EmployeeOption | null>(
    currentId ? { id: currentId, name: assignedEmployeeName ?? "" } : null
  );
  const { mutateAsync, isPending } = useAssignLead(lead.id);

  const assign = async () => {
    if (!employee) return;
    try {
      await mutateAsync(employee);
      onClose();
    } catch {
      // the reason is in the toast
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign lead</DialogTitle>
          <DialogDescription>
            The new owner of the lead gets a notification
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="lead-owner">Assigned to</Label>
          <EmployeePicker
            id="lead-owner"
            value={employee}
            onChange={setEmployee}
            clearable={false}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={assign}
            disabled={isPending || !employee || employee.id === currentId}
          >
            Assign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
