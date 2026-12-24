"use client";

import { useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import {
  Container,
  EmptyState,
  ErrorState,
  LinkTabs,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth";
import { useEmployeeFilter } from "@/hooks/useEmployeeFilter";
import { useListParams } from "@/hooks/useListParams";
import { useOpenRecord, useUrlParams } from "@/hooks/useUrlParams";
import { EMPTY, formatDate } from "@/lib/format";
import { Can, useCan } from "@/lib/rbac";
import { useMoveTask, useTaskBoard, useTasks, type Task } from "../api";
import { movesOf, TASK_PRIORITIES, TASK_STATUSES } from "../utils";
import { TaskBoard } from "./TaskBoard";
import { TaskFormDialog } from "./TaskFormDialog";
import { TaskPanel } from "./TaskPanel";
import { Assignee, DueDate } from "./TaskParts";

const COLUMNS: Column<Task>[] = [
  {
    key: "title",
    header: "Title",
    sortField: "title",
    cell: ({ title }) => (
      <div className="max-w-96 truncate font-medium">{title}</div>
    ),
  },
  {
    key: "status",
    header: "Status",
    sortField: "status",
    cell: ({ status }) => <StatusBadge status={status} />,
  },
  {
    key: "priority",
    header: "Priority",
    className: "hidden sm:table-cell",
    cell: ({ priority }) => <StatusBadge status={priority} />,
  },
  {
    key: "assignee",
    header: "Assigned to",
    className: "hidden md:table-cell",
    cell: ({ assigneeName }) => <Assignee name={assigneeName} />,
  },
  {
    key: "due",
    header: "Due",
    sortField: "dueDate",
    className: "hidden sm:table-cell",
    cell: (task) => (task.dueDate ? <DueDate task={task} /> : EMPTY),
  },
  {
    key: "created",
    header: "Created",
    sortField: "createdAt",
    className: "hidden xl:table-cell",
    cell: ({ createdAt }) => (
      <span className="whitespace-nowrap">{formatDate(createdAt)}</span>
    ),
  },
];

export function TasksFeature() {
  const can = useCan();
  const { user } = useAuth();
  const [isAdding, setAdding] = useState(false);
  const panel = useOpenRecord("task");
  const { searchParams, hrefWith } = useUrlParams();
  const isList = searchParams.get("view") === "list";

  const employees = useEmployeeFilter("My tasks");
  const params = useListParams([
    "search",
    "assignee",
    "priority",
    // The board has a column for each status
    ...(isList ? (["status"] as const) : []),
  ]);
  const { search, priority } = params.filters;
  const assignee = employees.toId(params.filters.assignee);
  const board = useTaskBoard({ search, priority, assignee }, !isList);
  const list = useTasks({ ...params.query, assignee }, isList);
  const move = useMoveTask();
  const mover = {
    userId: user?.employeeId,
    isManager: can("tasks:assign"),
  };

  const addButton = (
    <Can permission="tasks:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        New task
      </Button>
    </Can>
  );
  const isEmpty =
    board.data &&
    TASK_STATUSES.every((status) => board.data.totals[status] === 0);

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Tasks"
        description="Who does what, and by when"
        actions={addButton}
      />
      <LinkTabs
        label="View"
        tabs={[
          {
            href: hrefWith({ view: undefined, page: undefined }),
            label: "Board",
            active: !isList,
          },
          { href: hrefWith({ view: "list" }), label: "List", active: isList },
        ]}
      />
      <FilterBar
        params={params}
        filters={[
          { key: "search", label: "Search tasks", type: "search" },
          {
            key: "assignee",
            label: "Assigned to",
            type: "select",
            options: employees.options,
          },
          {
            key: "priority",
            label: "Priority",
            type: "select",
            options: TASK_PRIORITIES,
          },
          ...(isList
            ? [
                {
                  key: "status" as const,
                  label: "Status",
                  type: "select" as const,
                  options: TASK_STATUSES,
                },
              ]
            : []),
        ]}
      />

      {isList ? (
        <DataTable
          columns={COLUMNS}
          query={list}
          params={params}
          rowKey={({ id }) => id}
          noun="tasks"
          empty={{
            icon: <ClipboardList className="h-10 w-10" />,
            action: addButton,
          }}
          onRowClick={({ id }) => panel.open(id)}
        />
      ) : board.error ? (
        <ErrorState
          error={board.error}
          noun="the tasks"
          onRetry={() => board.refetch()}
        />
      ) : !board.data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((status) => (
            <Skeleton key={status} className="h-72" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState
          icon={<ClipboardList className="h-10 w-10" />}
          title={
            params.hasFilters ? "No tasks match these filters" : "No tasks yet"
          }
          action={
            params.hasFilters ? (
              <Button variant="outline" onClick={params.clearFilters}>
                Clear filters
              </Button>
            ) : (
              addButton
            )
          }
        />
      ) : (
        <TaskBoard
          board={board.data}
          movesOf={(task) => (can("tasks:write") ? movesOf(task, mover) : [])}
          onMove={({ id }, status) => move.mutate({ id, status })}
          onOpen={panel.open}
        />
      )}

      {panel.id && (
        <TaskPanel key={panel.id} id={panel.id} onClose={panel.close} />
      )}
      {isAdding && <TaskFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
