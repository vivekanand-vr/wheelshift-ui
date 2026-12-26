"use client";

import { useState } from "react";
import {
  ConfirmationDialog,
  ErrorState,
  MaybeLink,
  StatusBadge,
  Warning,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoles, useSetRole, type Role } from "@/features/access-control/api";
import { accessLock, maySetRole } from "@/features/access-control/rules";
import { useAuth } from "@/features/auth";
import { enumLabel } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import type { Employee } from "../api";

export function RolesTab({ employee }: { employee: Employee }) {
  const can = useCan();
  const viewer = useAuth().user ?? {};
  const { data: roles, error, refetch } = useRoles();
  const setRole = useSetRole(employee);
  const [changing, setChanging] = useState<Role>();
  const close = () => setChanging(undefined);

  if (error)
    return <ErrorState error={error} noun="roles" onRetry={() => refetch()} />;
  if (!roles) return <Skeleton className="h-64" />;

  const lock = accessLock(viewer, employee);
  const mayAssign = can("rbac:roles:assign") && !lock;
  const has = (role: Role) => !!employee.roles?.includes(role.name);
  const isRemoval = !!changing && has(changing);

  return (
    <div className="space-y-4">
      {lock && <p className="text-muted-foreground text-sm">{lock}</p>}
      {!employee.roles?.length && (
        <Warning>
          Without a role {employee.name} can sign in but not open any records.
        </Warning>
      )}
      <Card className="gap-0 overflow-hidden py-0">
        <ul className="divide-y">
          {roles.map((role) => (
            <li
              key={role.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
            >
              <div className="min-w-0 flex-1 basis-60">
                <div className="flex items-center gap-2 font-medium">
                  {enumLabel(role.name)}
                  {has(role) && <StatusBadge status="ASSIGNED" />}
                </div>
                <p className="text-muted-foreground text-sm">
                  {role.description}
                </p>
              </div>
              {mayAssign &&
                (maySetRole(viewer, role.name) ? (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`${has(role) ? "Remove" : "Add"} ${enumLabel(role.name)}`}
                    onClick={() => setChanging(role)}
                  >
                    {has(role) ? "Remove" : "Add"}
                  </Button>
                ) : (
                  <span className="text-muted-foreground text-xs">
                    Only a super admin can change this
                  </span>
                ))}
            </li>
          ))}
        </ul>
      </Card>
      <MaybeLink
        href="/access-control"
        className="text-link w-fit rounded-sm text-sm font-medium underline-offset-4 hover:underline"
      >
        See what each role may do
      </MaybeLink>
      <ConfirmationDialog
        open={!!changing}
        onClose={close}
        variant={isRemoval ? "destructive" : "default"}
        title={`${isRemoval ? "Remove" : "Add"} the role ${enumLabel(changing?.name)}?`}
        description={`${employee.name} ${
          isRemoval ? "loses" : "gets"
        } everything this role allows, from their next click on.`}
        confirmText={isRemoval ? "Remove role" : "Add role"}
        typed={employee.name}
        isLoading={setRole.isPending}
        onConfirm={() => {
          if (changing)
            setRole.mutate(
              { role: changing, assign: !isRemoval },
              { onSettled: close }
            );
        }}
      />
    </div>
  );
}
