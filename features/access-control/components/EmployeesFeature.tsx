"use client";

import { useState } from "react";
import { Container } from "@/components/common/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { EmployeesTable } from "./employee/EmployeesTable";
import { useEmployeeManagement, useRoleManagement } from "../hooks";
import {
  EmployeeRolesDialog,
  EmployeeDataScopesDialog,
  EmployeePermissionsDialog,
} from "./employee";
import type { Employee } from "@/types";

export function EmployeesFeature() {
  const employeeManagement = useEmployeeManagement();
  const roleManagement = useRoleManagement();
  const [employeeRolesDialogOpen, setEmployeeRolesDialogOpen] = useState(false);
  const [employeeScopesDialogOpen, setEmployeeScopesDialogOpen] =
    useState(false);
  const [employeePermissionsDialogOpen, setEmployeePermissionsDialogOpen] =
    useState(false);

  const handleManageRoles = (employee: Employee) => {
    employeeManagement.setSelectedEmployee(employee);
    setEmployeeRolesDialogOpen(true);
  };

  const handleManageScopes = (employee: Employee) => {
    employeeManagement.setSelectedEmployee(employee);
    setEmployeeScopesDialogOpen(true);
  };

  const handleManagePermissions = (employee: Employee) => {
    employeeManagement.setSelectedEmployee(employee);
    setEmployeePermissionsDialogOpen(true);
  };

  return (
    <Container>
      <PageHeader
        title="Employee access"
        description="Manage employee roles, permissions, and data access"
      />

      <EmployeesTable
        onManageRoles={handleManageRoles}
        onManageScopes={handleManageScopes}
        onManagePermissions={handleManagePermissions}
      />

      {/* Dialogs */}
      <EmployeeRolesDialog
        open={employeeRolesDialogOpen}
        onClose={() => {
          setEmployeeRolesDialogOpen(false);
          employeeManagement.setSelectedEmployee(null);
        }}
        employee={employeeManagement.selectedEmployee}
        roles={roleManagement.roles}
        employeeRoles={employeeManagement.employeeRoles}
        employeeRolesLoading={employeeManagement.employeeRolesLoading}
        onAssignRole={employeeManagement.handleAssignRole}
        onRemoveRole={employeeManagement.handleRemoveRole}
        isAssigning={employeeManagement.isAssigningRole}
        isRemoving={employeeManagement.isRemovingRole}
      />

      <EmployeeDataScopesDialog
        open={employeeScopesDialogOpen}
        onClose={() => {
          setEmployeeScopesDialogOpen(false);
          employeeManagement.setSelectedEmployee(null);
        }}
        employee={employeeManagement.selectedEmployee}
      />

      {employeeManagement.selectedEmployee && (
        <EmployeePermissionsDialog
          open={employeePermissionsDialogOpen}
          onClose={() => {
            setEmployeePermissionsDialogOpen(false);
            employeeManagement.setSelectedEmployee(null);
          }}
          employee={employeeManagement.selectedEmployee}
        />
      )}
    </Container>
  );
}
