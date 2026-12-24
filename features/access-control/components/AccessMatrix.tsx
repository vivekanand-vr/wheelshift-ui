"use client";

import { useState } from "react";
import { Check, Minus, Search, SearchX } from "lucide-react";
import {
  Container,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { enumLabel } from "@/lib/format";
import { usePermissions, useRoles, type Permission, type Role } from "../api";
import { groupPermissions, permissionsByRole } from "../rules";

function Matrix({
  roles,
  permissions,
}: {
  roles: Role[];
  permissions: Permission[];
}) {
  const [text, setText] = useState("");
  const columns = permissionsByRole(roles);
  const groups = groupPermissions(permissions, text);

  return (
    <>
      <div className="relative w-full sm:w-80">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <Input
          aria-label="Search permissions"
          placeholder="Search permissions"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="pl-9"
        />
      </div>
      {groups.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-10 w-10" />}
          title="No permissions match this search"
          action={
            <Button variant="outline" onClick={() => setText("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          {/* Scrolls by itself, so that the names of the roles stay in view */}
          <div
            className="max-h-[calc(100dvh-16rem)] min-h-64 overflow-auto"
            tabIndex={0}
            role="region"
            aria-label="Permissions by role"
          >
            <table className="w-full text-sm">
              <thead className="bg-muted sticky top-0 z-10">
                <tr>
                  <th
                    scope="col"
                    className="text-muted-foreground h-11 min-w-64 px-4 text-left text-xs font-medium"
                  >
                    Permission
                  </th>
                  {columns.map(({ role, held }) => (
                    <th
                      key={role.id}
                      scope="col"
                      title={role.description}
                      className="min-w-24 px-2 py-2 text-center text-xs font-medium"
                    >
                      {enumLabel(role.name)}
                      <span className="text-muted-foreground block font-normal tabular-nums">
                        {held.size} of {permissions.length}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map(({ title, items }) => (
                <tbody key={title} className="divide-y border-t">
                  <tr className="bg-muted/50">
                    <th
                      scope="colgroup"
                      colSpan={columns.length + 1}
                      className="px-4 py-2 text-left text-xs font-semibold"
                    >
                      {title}
                    </th>
                  </tr>
                  {items.map(({ id, name, description }) => (
                    <tr key={id} className="hover:bg-accent">
                      <th
                        scope="row"
                        className="px-4 py-2.5 text-left font-normal"
                      >
                        {description ?? name}
                        <span className="text-muted-foreground block font-mono text-xs">
                          {name}
                        </span>
                      </th>
                      {columns.map(({ role, held }) => (
                        <td key={role.id} className="px-2 text-center">
                          {held.has(name) ? (
                            <Check
                              className="text-success mx-auto h-4 w-4"
                              role="img"
                              aria-label="Yes"
                            />
                          ) : (
                            <Minus
                              className="text-muted-foreground/50 mx-auto h-4 w-4"
                              role="img"
                              aria-label="No"
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

/** What each role may do. It is part of the backend, so nobody edits it here. */
export function AccessMatrix() {
  const roles = useRoles();
  const permissions = usePermissions();
  const error = roles.error ?? permissions.error;

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Roles and permissions"
        description="What each role may do. To change what one person may do, open them under Employees."
      />
      {error ? (
        <ErrorState
          error={error}
          noun="roles and permissions"
          onRetry={() => {
            void roles.refetch();
            void permissions.refetch();
          }}
        />
      ) : roles.data && permissions.data ? (
        <Matrix roles={roles.data} permissions={permissions.data} />
      ) : (
        <Skeleton className="h-96" />
      )}
    </Container>
  );
}
