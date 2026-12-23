"use client";

import {
  ChevronDown,
  MapPin,
  RotateCcwKey,
  Shield,
  ShieldUser,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useListParams } from "@/hooks/useListParams";
import { EMPTY, enumLabel, getInitials } from "@/lib/format";
import type { Employee } from "@/types";
import { useEmployees } from "../../api/queries";

interface EmployeesTableProps {
  onManageRoles: (employee: Employee) => void;
  onManageScopes: (employee: Employee) => void;
  onManagePermissions: (employee: Employee) => void;
}

const FILTER_KEYS = ["search"] as const;

export function EmployeesTable({
  onManageRoles,
  onManageScopes,
  onManagePermissions,
}: EmployeesTableProps) {
  const params = useListParams(FILTER_KEYS);
  const query = useEmployees(params.query);

  const columns: Column<Employee>[] = [
    {
      key: "name",
      header: "Employee",
      sortField: "name",
      cell: (employee) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300 text-xs font-semibold">
              {getInitials(employee.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate font-medium">{employee.name}</div>
            <div className="text-muted-foreground truncate text-xs">
              {employee.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "roles",
      header: "Roles",
      className: "hidden md:table-cell",
      cell: (employee) => employee.roles?.map(enumLabel).join(", ") || EMPTY,
    },
    {
      key: "position",
      header: "Position",
      sortField: "position",
      className: "hidden lg:table-cell",
      cell: (employee) => employee.position ?? EMPTY,
    },
    {
      key: "department",
      header: "Department",
      sortField: "department",
      className: "hidden xl:table-cell",
      cell: (employee) => employee.department ?? EMPTY,
    },
    {
      key: "status",
      header: "Status",
      sortField: "status",
      className: "hidden sm:table-cell",
      cell: (employee) => <StatusBadge status={employee.status} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (employee) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <ShieldUser />
              Manage access
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onManageRoles(employee)}>
              <Shield className="mr-2 h-4 w-4" />
              Roles
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onManagePermissions(employee)}>
              <RotateCcwKey className="mr-2 h-4 w-4" />
              Permissions
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onManageScopes(employee)}>
              <MapPin className="mr-2 h-4 w-4" />
              Data scopes
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <FilterBar
        params={params}
        filters={[{ key: "search", label: "Search employees", type: "search" }]}
      />
      <DataTable
        columns={columns}
        query={query}
        params={params}
        rowKey={(employee) => employee.id}
        noun="employees"
        empty={{ icon: <Users className="h-10 w-10" /> }}
      />
    </div>
  );
}
