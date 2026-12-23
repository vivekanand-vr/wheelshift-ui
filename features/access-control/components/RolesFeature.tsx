"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "@/components/common/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { getApiErrorMessage } from "@/lib/api";
import { RolePermissionsDialog, RolesGridView, RolesListView } from "./roles";
import { useRoleManagement } from "../hooks";
import { Grid3x3, List, Search, Shield } from "lucide-react";
import { RolesGridViewSkeleton, RolesListViewSkeleton } from "./shimmer";

type ViewMode = "grid" | "list";

export function RolesFeature() {
  const roleManagement = useRoleManagement();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  return (
    <Container>
      <PageHeader
        title="Roles"
        description="View system roles and their permissions"
      />

      <div className="space-y-6">
        {/* Actions Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              placeholder="Search roles..."
              value={roleManagement.search}
              onChange={(e) => roleManagement.setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border p-1">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8 p-0"
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="h-8 w-8 p-0"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Roles View */}
        {roleManagement.rolesLoading ? (
          viewMode === "grid" ? (
            <RolesGridViewSkeleton />
          ) : (
            <RolesListViewSkeleton />
          )
        ) : roleManagement.rolesError ? (
          <EmptyState
            icon={<Shield className="h-6 w-6" />}
            title="Could not load roles"
            description={getApiErrorMessage(
              roleManagement.rolesError,
              "Please try again later"
            )}
          />
        ) : roleManagement.filteredRoles.length === 0 ? (
          <EmptyState
            icon={<Shield className="h-6 w-6" />}
            title="No roles found"
            description={
              roleManagement.search
                ? "No roles match your search criteria"
                : "There are no roles to show"
            }
          />
        ) : viewMode === "grid" ? (
          <RolesGridView
            roles={roleManagement.filteredRoles}
            onViewPermissions={roleManagement.setSelectedRole}
          />
        ) : (
          <RolesListView
            roles={roleManagement.filteredRoles}
            onViewPermissions={roleManagement.setSelectedRole}
          />
        )}
      </div>

      {/* Dialogs */}
      <RolePermissionsDialog
        open={!!roleManagement.selectedRole}
        onClose={() => roleManagement.setSelectedRole(null)}
        role={roleManagement.selectedRole}
      />
    </Container>
  );
}
