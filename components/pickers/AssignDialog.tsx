"use client";

import { useState } from "react";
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
import { EmployeePicker, type EmployeeOption } from "./EmployeePicker";

interface AssignDialogProps {
  title: string;
  description: string;
  current: { id?: number; name?: string };
  /** Whether the record may be left without an owner */
  clearable?: boolean;
  isPending: boolean;
  onAssign: (employee: EmployeeOption | null) => Promise<unknown>;
  onClose: () => void;
}

/** Chooses who looks after a lead or a task */
export function AssignDialog({
  title,
  description,
  current,
  clearable = false,
  isPending,
  onAssign,
  onClose,
}: AssignDialogProps) {
  const [employee, setEmployee] = useState<EmployeeOption | null>(
    current.id ? { id: current.id, name: current.name ?? "" } : null
  );

  const assign = async () => {
    try {
      await onAssign(employee);
      onClose();
    } catch {
      // the reason is in the toast
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="assign-to">Assigned to</Label>
          <EmployeePicker
            id="assign-to"
            placeholder={clearable ? "Unassigned" : undefined}
            value={employee}
            onChange={setEmployee}
            clearable={clearable}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={assign}
            disabled={
              isPending ||
              employee?.id === current.id ||
              (!employee && !clearable)
            }
          >
            {employee || !clearable ? "Assign" : "Unassign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
