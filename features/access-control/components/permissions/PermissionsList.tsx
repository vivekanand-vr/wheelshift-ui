import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import { EmptyState } from "@/components/common/EmptyState";
import { Key } from "lucide-react";
import {
  getActionDisplay,
  getResourceDisplay,
  getIconBackground,
} from "../../utils";
import { PermissionsListSkeleton } from "../shimmer";
import type { Permission } from "../../types";

interface PermissionsListProps {
  permissionsLoading: boolean;
  groupedPermissions: Record<string, Permission[]>;
  search: string;
}

export function PermissionsList({
  permissionsLoading,
  groupedPermissions,
  search,
}: PermissionsListProps) {
  return (
    <div className="space-y-6">
      {permissionsLoading ? (
        <PermissionsListSkeleton />
      ) : Object.keys(groupedPermissions).length === 0 ? (
        <EmptyState
          icon={<Key className="h-6 w-6" />}
          title="No permissions found"
          description={
            search
              ? "No permissions match your search criteria"
              : "There are no permissions to show"
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Object.entries(groupedPermissions).map(([resource, perms]) => {
            const resourceDisplay = getResourceDisplay(resource);
            const ResourceIcon = resourceDisplay.icon;
            return (
              <Card
                key={resource}
                className="hover:border-primary/50 flex flex-col p-4 transition-all hover:shadow-md"
              >
                {/* Resource Header */}
                <div className="mb-4 flex items-center gap-2">
                  <div
                    className={`rounded-lg p-2 ${getIconBackground(resourceDisplay.color)}`}
                  >
                    <ResourceIcon
                      className={`h-5 w-5 ${resourceDisplay.color}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-x-2">
                    <Typography
                      variant="small"
                      className={`truncate font-bold ${resourceDisplay.color}`}
                    >
                      {resourceDisplay.label}
                    </Typography>
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {perms.length}{" "}
                      {perms.length === 1 ? "Permission" : "Permissions"}
                    </Badge>
                  </div>
                </div>

                {/* Permissions List */}
                <div className="flex-1 space-y-2">
                  {perms.map((permission) => {
                    const actionDisplay = getActionDisplay(permission.action);
                    const ActionIcon = actionDisplay.icon;
                    return (
                      <div
                        key={permission.id}
                        className="hover:bg-accent rounded-lg border p-2.5 transition-all"
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <ActionIcon className="h-3.5 w-3.5 shrink-0" />
                          <Typography
                            variant="small"
                            className="flex-1 truncate text-sm font-semibold"
                          >
                            {actionDisplay.label}
                          </Typography>
                        </div>
                        {permission.description && (
                          <Typography
                            variant="small"
                            className="text-muted-foreground line-clamp-2 text-xs leading-relaxed"
                          >
                            {permission.description}
                          </Typography>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
