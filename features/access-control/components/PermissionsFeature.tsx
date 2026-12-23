"use client";

import { Input } from "@/components/ui/input";
import { Container } from "@/components/common/Container";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { getApiErrorMessage } from "@/lib/api";
import { PermissionsList } from "./permissions";
import { usePermissionManagement } from "../hooks";
import { Key, Search } from "lucide-react";

export function PermissionsFeature() {
  const permissionManagement = usePermissionManagement();

  return (
    <Container>
      <PageHeader
        title="Permissions"
        description="View granular system permissions"
      />

      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Search permissions..."
            value={permissionManagement.search}
            onChange={(e) => permissionManagement.setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Permissions View */}
        {permissionManagement.permissionsError ? (
          <EmptyState
            icon={<Key className="h-6 w-6" />}
            title="Could not load permissions"
            description={getApiErrorMessage(
              permissionManagement.permissionsError,
              "Please try again later"
            )}
          />
        ) : (
          <PermissionsList
            permissionsLoading={permissionManagement.permissionsLoading}
            groupedPermissions={permissionManagement.groupedPermissions}
            search={permissionManagement.search}
          />
        )}
      </div>
    </Container>
  );
}
