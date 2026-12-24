"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionBar,
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  PersonAvatar,
  StatusBadge,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accountLock, roleNames } from "@/features/access-control/rules";
import { useAuth } from "@/features/auth";
import { Facts } from "@/features/vehicles/components/VehicleTabs";
import { useUrlParams } from "@/hooks/useUrlParams";
import { EMPTY, enumLabel, formatDate, formatDateTime } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import {
  isStillNeeded,
  useDeleteEmployee,
  useEmployee,
  useSetEmployeeStatus,
  type EmployeeStatus,
} from "../api";
import { employeeActions } from "../utils";
import { DataAccessTab } from "./DataAccessTab";
import { EmployeeFormDialog } from "./EmployeeFormDialog";
import { GrantsTab } from "./GrantsTab";
import { PerformanceTab } from "./PerformanceTab";
import { ResetPasswordDialog } from "./ResetPasswordDialog";
import { RolesTab } from "./RolesTab";

type Dialog =
  | { type: "edit" | "password" | "delete" | "needed" }
  | { type: "status"; status: EmployeeStatus };

export function EmployeeDetail({ id }: { id: number }) {
  const router = useRouter();
  const can = useCan();
  const { user } = useAuth();
  const { searchParams, update } = useUrlParams();
  const { data: employee, error, refetch } = useEmployee(id);
  const setStatus = useSetEmployeeStatus(id);
  const remove = useDeleteEmployee(id);
  const [dialog, setDialog] = useState<Dialog>();
  const close = () => setDialog(undefined);

  if (!employee) {
    return (
      <Container>
        <BackLink href="/employees" label="Employees" />
        {error ? (
          <ErrorState
            error={error}
            noun="this employee"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-64" />
        )}
      </Container>
    );
  }

  const isMe = user?.employeeId === id;
  const lock = accountLock(user ?? {}, employee);

  const changeStatus = (status: EmployeeStatus) =>
    setStatus.mutate(status, { onSettled: close });

  const tabs = [
    can("sales:read") && {
      key: "performance",
      label: "Performance",
      content: <PerformanceTab id={id} />,
    },
    can("rbac:read") && {
      key: "roles",
      label: "Roles",
      content: <RolesTab employee={employee} />,
    },
    can("rbac:read") && {
      key: "permissions",
      label: "Extra permissions",
      content: <GrantsTab employee={employee} />,
    },
    can("rbac:read") && {
      key: "data",
      label: "Data access",
      content: <DataAccessTab employee={employee} />,
    },
  ].filter((tab) => !!tab);
  const wanted = searchParams.get("tab");
  const tab = (tabs.find(({ key }) => key === wanted) ?? tabs[0])?.key;

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href="/employees" label="Employees" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PersonAvatar person={employee} className="size-14" />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {employee.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <StatusBadge status={employee.status} />
                <span className="text-muted-foreground text-sm">
                  {roleNames(employee.roles)}
                </span>
              </div>
            </div>
          </div>
          <ActionBar
            allowedActions={employeeActions({
              isMe,
              isLocked: !!lock,
              status: employee.status,
              can,
            })}
            disabled={setStatus.isPending}
            handlers={{
              EDIT: () => setDialog({ type: "edit" }),
              RESET_PASSWORD: () => setDialog({ type: "password" }),
              DELETE: () => setDialog({ type: "delete" }),
            }}
            onChangeStatus={(status) =>
              status === "ACTIVE"
                ? changeStatus(status)
                : setDialog({
                    type: "status",
                    status: status as EmployeeStatus,
                  })
            }
          >
            {can("audit-logs:read") && (
              <Button variant="outline" asChild>
                <Link href={`/audit-log?category=EMPLOYEE&entityId=${id}`}>
                  Changes
                </Link>
              </Button>
            )}
          </ActionBar>
        </div>
      </div>

      {(lock || isMe) && (
        <p className="text-muted-foreground text-sm">
          {lock ??
            "This is you. Your password and sign-ins are on your profile."}
        </p>
      )}

      <Card className="p-5">
        <Facts
          items={[
            { label: "Email", value: employee.email },
            { label: "Phone", value: employee.phone || EMPTY },
            { label: "Position", value: employee.position || EMPTY },
            { label: "Department", value: employee.department || EMPTY },
            { label: "Joined on", value: formatDate(employee.joinDate) },
            {
              label: "Last sign-in",
              value: employee.lastLogin
                ? formatDateTime(employee.lastLogin)
                : "Never",
            },
          ]}
        />
      </Card>

      {tab && (
        <Tabs
          value={tab}
          onValueChange={(next) => update({ tab: next })}
          className="gap-4"
        >
          <div className="overflow-x-auto">
            <TabsList>
              {tabs.map(({ key, label }) => (
                <TabsTrigger key={key} value={key} className="px-4">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {tabs.map(({ key, content }) => (
            <TabsContent key={key} value={key}>
              {content}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {dialog?.type === "edit" && (
        <EmployeeFormDialog employee={employee} onClose={close} />
      )}
      {dialog?.type === "password" && (
        <ResetPasswordDialog employee={employee} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog?.type === "status"}
        onClose={close}
        title={`Make ${employee.name} ${dialog?.type === "status" ? enumLabel(dialog.status).toLowerCase() : ""}?`}
        description="They are signed out everywhere and cannot sign in until the account is active again. Their records stay."
        confirmText="Change status"
        isLoading={setStatus.isPending}
        onConfirm={() => {
          if (dialog?.type === "status") changeStatus(dialog.status);
        }}
      />
      <ConfirmationDialog
        open={dialog?.type === "delete"}
        onClose={close}
        title={`Delete ${employee.name}?`}
        description="The account is removed for good. For somebody who worked here, make them inactive instead."
        confirmText="Delete employee"
        typed={employee.name}
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace("/employees");
          } catch (reason) {
            // Any other reason is in the toast
            setDialog(isStillNeeded(reason) ? { type: "needed" } : undefined);
          }
        }}
      />
      <ConfirmationDialog
        open={dialog?.type === "needed"}
        onClose={close}
        variant="default"
        title={`${employee.name} cannot be deleted`}
        description={`They have sales or tasks, which would lose their owner.${
          employee.status === "INACTIVE"
            ? " The account is inactive already, so nobody can use it."
            : " Make them inactive instead: they can no longer sign in, and the records stay."
        }`}
        confirmText={
          employee.status === "INACTIVE" ? "Understood" : "Make inactive"
        }
        isLoading={setStatus.isPending}
        onConfirm={() =>
          employee.status === "INACTIVE" ? close() : changeStatus("INACTIVE")
        }
      />
    </Container>
  );
}
