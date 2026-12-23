"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Eye } from "lucide-react";
import type { Role } from "../../types";
import { getIconBackground, getRoleDisplay } from "../../utils";

interface RoleCardProps {
  role: Role;
  onViewPermissions: (role: Role) => void;
}

export function RoleCard({ role, onViewPermissions }: RoleCardProps) {
  const roleDisplay = getRoleDisplay(role.name);
  const RoleIcon = roleDisplay.icon;

  return (
    <Card className="group hover:border-primary/50 relative overflow-hidden p-5 transition-all duration-200 hover:shadow-lg">
      {/* Background Gradient */}
      <div className="from-primary/5 absolute inset-0 bg-linear-to-br to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

      <div className="relative flex flex-col space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div
              className={`rounded-xl p-2.5 ${getIconBackground(roleDisplay.color)}`}
            >
              <RoleIcon className={`h-6 w-6 ${roleDisplay.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <Typography
                variant="small"
                className="truncate text-base font-semibold"
              >
                {roleDisplay.label}
              </Typography>
              <div className="mt-1 flex flex-row gap-1.5">
                <Badge variant="outline" className="w-fit font-mono text-xs">
                  {role.name}
                </Badge>
                {role.isSystem && (
                  <Badge variant="secondary" className="w-fit text-xs">
                    System
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {role.description && (
          <Typography
            variant="small"
            className="text-muted-foreground line-clamp-3 min-h-15 text-sm leading-relaxed"
          >
            {role.description}
          </Typography>
        )}

        {/* Divider */}
        <div className="border-t" />

        {/* Stats Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Typography
              variant="small"
              className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
            >
              Permissions
            </Typography>
            <Typography variant="small" className="text-2xl font-bold">
              {role.permissions?.length || 0}
            </Typography>
          </div>

          {/* View Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewPermissions(role)}
            className="text-primary hover:text-primary hover:bg-primary/10 w-full"
          >
            <Eye className="mr-2 h-4 w-4" />
            View Permissions
          </Button>
        </div>
      </div>
    </Card>
  );
}
