"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Eye } from "lucide-react";
import type { Role } from "../../types";
import { getIconBackground, getRoleDisplay } from "../../utils";

interface RolesListViewProps {
  roles: Role[];
  onViewPermissions: (role: Role) => void;
}

export function RolesListView({
  roles,
  onViewPermissions,
}: RolesListViewProps) {
  return (
    <div className="space-y-3">
      {roles.map((role) => {
        const roleDisplay = getRoleDisplay(role.name);
        const RoleIcon = roleDisplay.icon;

        return (
          <Card
            key={role.id}
            className="group hover:border-primary/50 relative overflow-hidden transition-all duration-200 hover:shadow-md"
          >
            {/* Background Gradient */}
            <div className="from-primary/5 absolute inset-0 bg-linear-to-r to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

            <div className="relative flex items-center gap-4 p-4">
              {/* Icon */}
              <div
                className={`shrink-0 rounded-xl p-3 ${getIconBackground(roleDisplay.color)}`}
              >
                <RoleIcon className={`h-5 w-5 ${roleDisplay.color}`} />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Typography
                    variant="small"
                    className="text-base font-semibold"
                  >
                    {roleDisplay.label}
                  </Typography>
                  <Badge variant="outline" className="font-mono text-xs">
                    {role.name}
                  </Badge>
                  {role.isSystem && (
                    <Badge variant="secondary" className="text-xs">
                      System
                    </Badge>
                  )}
                </div>
                {role.description && (
                  <Typography
                    variant="small"
                    className="text-muted-foreground line-clamp-1 text-sm"
                  >
                    {role.description}
                  </Typography>
                )}
              </div>

              {/* Stats */}
              <div className="flex shrink-0 items-center gap-6">
                <div className="text-center">
                  <Typography
                    variant="small"
                    className="text-muted-foreground text-xs font-medium"
                  >
                    Permissions:
                  </Typography>
                  <Typography variant="small" className="ml-1 font-bold">
                    {role.permissions?.length || 0}
                  </Typography>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewPermissions(role)}
                  className="min-w-25"
                >
                  <Eye className="mr-1.5 h-3.5 w-3.5" />
                  View Permissions
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
