"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Typography } from "@/components/ui/typography";
import { Search } from "lucide-react";
import type { Role } from "../../types";
import {
  getActionDisplay,
  getResourceDisplay,
  getRoleDisplay,
  getIconBackground,
  groupPermissionsByResource,
} from "../../utils";

interface RolePermissionsDialogProps {
  open: boolean;
  onClose: () => void;
  role: Role | null;
}

/**
 * Lists the permissions of a role. Read-only: the API does not change roles.
 */
export function RolePermissionsDialog({
  open,
  onClose,
  role,
}: RolePermissionsDialogProps) {
  const [search, setSearch] = useState("");

  if (!role) return null;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSearch("");
      onClose();
    }
  };

  const term = search.toLowerCase();
  const filteredPermissions = (role.permissions ?? []).filter(
    (permission) =>
      permission.name.toLowerCase().includes(term) ||
      permission.description?.toLowerCase().includes(term)
  );
  const groupedPermissions = groupPermissionsByResource(filteredPermissions);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex h-[90vh] max-w-4xl flex-col p-0">
        <DialogHeader className="shrink-0 border-b px-6 pt-6 pb-4">
          <DialogTitle className="text-xl">
            {getRoleDisplay(role.name).label} Permissions
          </DialogTitle>
          <DialogDescription>
            What employees with this role may do
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 flex-col overflow-hidden px-6">
          {/* Search */}
          <div className="relative shrink-0 py-4">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              placeholder="Search permissions by resource or action..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 pl-9"
            />
          </div>

          {/* Permissions List */}
          <div className="flex flex-1 flex-col overflow-hidden pt-2">
            <Typography
              variant="small"
              className="mb-3 shrink-0 text-sm font-semibold"
            >
              Permissions
              <Badge variant="secondary" className="ml-2">
                {filteredPermissions.length}
              </Badge>
            </Typography>
            <ScrollArea className="-mx-6 flex-1 px-6">
              <div className="space-y-6 pr-4 pb-4">
                {Object.keys(groupedPermissions).length === 0 ? (
                  <div className="py-12 text-center">
                    <Typography
                      variant="small"
                      className="text-muted-foreground"
                    >
                      {search
                        ? "No permissions match your search criteria"
                        : "This role has no permissions"}
                    </Typography>
                  </div>
                ) : (
                  Object.entries(groupedPermissions).map(
                    ([resource, permissions]) => {
                      const resourceDisplay = getResourceDisplay(resource);
                      const ResourceIcon = resourceDisplay.icon;
                      return (
                        <div key={resource} className="space-y-3">
                          <div className="bg-background sticky top-0 flex items-center gap-2 py-2">
                            <div
                              className={`rounded-lg p-1.5 ${getIconBackground(resourceDisplay.color)}`}
                            >
                              <ResourceIcon
                                className={`h-4 w-4 ${resourceDisplay.color}`}
                              />
                            </div>
                            <Typography
                              variant="small"
                              className={`font-semibold ${resourceDisplay.color}`}
                            >
                              {resourceDisplay.label}
                            </Typography>
                            <Badge variant="outline" className="ml-auto">
                              {permissions.length}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-1 gap-2 pl-8 md:grid-cols-2">
                            {permissions.map((permission) => {
                              const actionDisplay = getActionDisplay(
                                permission.action
                              );
                              const ActionIcon = actionDisplay.icon;
                              return (
                                <div
                                  key={permission.id}
                                  className="bg-card flex items-start gap-3 rounded-lg border p-3"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center gap-2">
                                      <ActionIcon className="h-4 w-4 shrink-0" />
                                      <Typography
                                        variant="small"
                                        className="truncate text-sm font-semibold"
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
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }
                  )
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <div className="bg-muted/50 flex shrink-0 justify-end gap-3 border-t px-6 py-4">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="min-w-25"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
