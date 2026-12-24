"use client";

import { useState } from "react";
import {
  ActionBar,
  ConfirmationDialog,
  ErrorState,
  FileList,
  PanelFacts,
  SidePanel,
  StatusBadge,
} from "@/components/common";
import { AssignDialog } from "@/components/pickers";
import { Skeleton } from "@/components/ui/skeleton";
import { toFiles } from "@/features/vehicles/utils";
import { EMPTY, formatDateTime } from "@/lib/format";
import {
  useAssignTask,
  useDeleteTask,
  useMoveTask,
  useTask,
  type TaskStatus,
} from "../api";
import { TaskFormDialog } from "./TaskFormDialog";
import { Assignee, DueDate, Tags } from "./TaskParts";

interface TaskPanelProps {
  id: number;
  onClose: () => void;
}

export function TaskPanel({ id, onClose }: TaskPanelProps) {
  const { data: task, error, refetch } = useTask(id);
  const move = useMoveTask();
  const assign = useAssignTask(id);
  const remove = useDeleteTask(id);
  const [dialog, setDialog] = useState<"edit" | "assign" | "delete">();
  const close = () => setDialog(undefined);

  if (!task) {
    return (
      <SidePanel title="Task" onClose={onClose}>
        {error ? (
          <ErrorState
            error={error}
            noun="this task"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-64" />
        )}
      </SidePanel>
    );
  }

  const files = toFiles(task.attachmentFileIds, task.attachmentFileUrls);

  return (
    <SidePanel title={task.title} onClose={onClose}>
      <ActionBar
        allowedActions={task.allowedActions}
        disabled={move.isPending}
        onChangeStatus={(status) =>
          move.mutate({ id, status: status as TaskStatus })
        }
        handlers={{
          EDIT: () => setDialog("edit"),
          ASSIGN: () => setDialog("assign"),
          DELETE: () => setDialog("delete"),
        }}
      />
      <PanelFacts
        items={[
          { label: "Status", value: <StatusBadge status={task.status} /> },
          { label: "Priority", value: <StatusBadge status={task.priority} /> },
          {
            label: "Assigned to",
            value: <Assignee name={task.assigneeName} />,
          },
          {
            label: "Due",
            value: task.dueDate ? <DueDate task={task} /> : EMPTY,
          },
          { label: "Created by", value: task.createdByName ?? EMPTY },
          { label: "Created", value: formatDateTime(task.createdAt) },
        ]}
      />
      <Tags tags={task.tags} />
      <section className="space-y-1">
        <h3 className="text-sm font-semibold">Description</h3>
        <p className="text-sm break-words whitespace-pre-line">
          {task.description || EMPTY}
        </p>
      </section>
      {files.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Attachments</h3>
          <div className="overflow-hidden rounded-md border">
            <FileList files={files} />
          </div>
        </section>
      )}

      {dialog === "edit" && <TaskFormDialog task={task} onClose={close} />}
      {dialog === "assign" && (
        <AssignDialog
          title="Assign task"
          description="The new assignee gets a notification"
          current={{ id: task.assigneeId, name: task.assigneeName }}
          clearable
          isPending={assign.isPending}
          onAssign={assign.mutateAsync}
          onClose={close}
        />
      )}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this task?"
        description="It is removed for everyone. This cannot be undone."
        confirmText="Delete task"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            onClose();
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </SidePanel>
  );
}
