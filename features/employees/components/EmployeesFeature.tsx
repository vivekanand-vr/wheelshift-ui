"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import {
  Container,
  PageHeader,
  PersonAvatar,
  StatusBadge,
} from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { roleNames } from "@/features/access-control/rules";
import { useListParams } from "@/hooks/useListParams";
import { EMPTY, formatDateTime } from "@/lib/format";
import { Can } from "@/lib/rbac";
import type { UserRole } from "@/types";
import { useEmployees, type Employee } from "../api";
import { EmployeeFormDialog } from "./EmployeeFormDialog";

const ROLES: UserRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES",
  "INSPECTOR",
  "FINANCE",
  "STORE_MANAGER",
];

const COLUMNS: Column<Employee>[] = [
  {
    key: "name",
    header: "Name",
    sortField: "name",
    cell: (employee) => (
      <div className="flex items-center gap-3">
        <PersonAvatar person={employee} />
        <div className="min-w-0">
          <div className="font-medium">{employee.name}</div>
          <div className="text-muted-foreground text-xs">{employee.email}</div>
        </div>
      </div>
    ),
  },
  {
    key: "roles",
    header: "Roles",
    cell: ({ roles }) => roleNames(roles),
  },
  {
    key: "position",
    header: "Position",
    sortField: "position",
    className: "hidden lg:table-cell",
    cell: ({ position }) => position || EMPTY,
  },
  {
    key: "department",
    header: "Department",
    sortField: "department",
    className: "hidden lg:table-cell",
    cell: ({ department }) => department || EMPTY,
  },
  {
    key: "lastLogin",
    header: "Last sign-in",
    sortField: "lastLogin",
    className: "hidden xl:table-cell",
    cell: ({ lastLogin }) => (
      <span className="whitespace-nowrap">
        {lastLogin ? formatDateTime(lastLogin) : "Never"}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    sortField: "status",
    cell: ({ status }) => <StatusBadge status={status} />,
  },
];

export function EmployeesFeature() {
  const router = useRouter();
  const [isAdding, setAdding] = useState(false);
  const params = useListParams(["name", "role", "status"]);
  const query = useEmployees(params.query);

  const addButton = (
    <Can permission="employees:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        Add employee
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Employees"
        description="Who works here, and what they may do"
        actions={addButton}
      />
      <FilterBar
        params={params}
        filters={[
          { key: "name", label: "Search by name or email", type: "search" },
          { key: "role", label: "Role", type: "select", options: ROLES },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: ["ACTIVE", "INACTIVE", "SUSPENDED"],
          },
        ]}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="employees"
        empty={{ icon: <Users className="h-10 w-10" />, action: addButton }}
        onRowClick={({ id }) => router.push(`/employees/${id}`)}
      />
      {isAdding && (
        <EmployeeFormDialog
          onClose={() => setAdding(false)}
          // Somebody new needs a role next
          onSaved={({ id }) => router.push(`/employees/${id}?tab=roles`)}
        />
      )}
    </Container>
  );
}
