"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyRound, Plus } from "lucide-react";
import {
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  FieldInputs,
  FormDialog,
} from "@/components/common";
import { EntityPicker, PickerRow } from "@/components/pickers/EntityPicker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddGrant,
  useEffectivePermissions,
  useGrants,
  usePermissions,
  useRemoveGrant,
  type Grant,
  type Permission,
} from "@/features/access-control/api";
import {
  accessLock,
  checkConfirmation,
  confirmField,
  groupPermissions,
  mayGrant,
} from "@/features/access-control/rules";
import { useAuth } from "@/features/auth";
import {
  checkFields,
  problemsResolver,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { formatDate } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import type { Employee } from "../api";

const REASON: FieldDef = {
  name: "reason",
  label: "Reason",
  type: "text",
  required: true,
  maxLength: 255,
};

interface FormValues {
  permission: Permission | null;
  values: FieldTexts;
}

function AddGrantDialog({
  employee,
  onClose,
}: {
  employee: Employee;
  onClose: () => void;
}) {
  const viewer = useAuth().user ?? {};
  const { data: all = [] } = usePermissions();
  const { data: effective = [] } = useEffectivePermissions(employee.id);
  const { mutateAsync } = useAddGrant(employee.id);
  const held = new Set(effective.map(({ name }) => name));
  const [fields] = useState(() => [REASON, confirmField(employee.name)]);

  const form = useForm<FormValues>({
    defaultValues: { permission: null, values: toTexts(fields) },
    resolver: problemsResolver(({ permission, values }) => ({
      ...(!permission && { permission: "Choose a permission" }),
      ...checkFields(fields, values),
      ...checkConfirmation(employee.name, values.confirm),
    })),
  });

  const submit = async ({ permission, values }: FormValues) => {
    try {
      await mutateAsync({
        permission: permission?.name,
        reason: values.reason.trim(),
      });
      onClose();
    } catch (error) {
      applyServerErrors(form, error);
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      title="Add a permission"
      description={`For ${employee.name} only, besides what their role allows`}
      submitLabel="Add permission"
    >
      <FormField
        control={form.control}
        name="permission"
        render={({ field, fieldState }) => (
          <FormItem className="min-w-0">
            <FormLabel htmlFor="permission">
              <span>
                Permission
                <span aria-hidden className="text-destructive">
                  *
                </span>
              </span>
            </FormLabel>
            <EntityPicker
              id="permission"
              placeholder="Select permission"
              searchPlaceholder="Search permissions"
              value={field.value}
              onChange={field.onChange}
              aria-invalid={fieldState.invalid}
              queryKey={["permissions", all.length]}
              search={async (text) =>
                groupPermissions(
                  all.filter(({ name }) => mayGrant(viewer, name)),
                  text
                ).flatMap(({ items }) => items)
              }
              getKey={({ id }) => id}
              getLabel={({ description, name }) => description ?? name}
              isItemDisabled={({ name }) => held.has(name)}
              renderItem={({ name, description, group }) => (
                <PickerRow
                  title={description ?? name}
                  detail={name}
                  aside={held.has(name) ? "Has it already" : group}
                />
              )}
            />
            <FormMessage />
          </FormItem>
        )}
      />
      <FieldInputs fields={fields} columns={1} />
    </FormDialog>
  );
}

export function GrantsTab({ employee }: { employee: Employee }) {
  const can = useCan();
  const viewer = useAuth().user ?? {};
  const { data: grants, error, refetch } = useGrants(employee.id);
  const { data: permissions } = usePermissions();
  const remove = useRemoveGrant(employee.id);
  const [isAdding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Grant>();

  if (error)
    return (
      <ErrorState
        error={error}
        noun="extra permissions"
        onRetry={() => refetch()}
      />
    );
  if (!grants) return <Skeleton className="h-40" />;

  const lock = accessLock(viewer, employee);
  const mayEdit = can("rbac:permissions:grant") && !lock;
  const describe = (name: string) =>
    permissions?.find((permission) => permission.name === name)?.description ??
    name;
  const addButton = mayEdit && (
    <Button onClick={() => setAdding(true)}>
      <Plus />
      Add permission
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {lock ??
            (mayEdit
              ? "What this person may do besides their role."
              : "What this person may do besides their role. Only a super admin can change it.")}
        </p>
        {grants.length > 0 && addButton}
      </div>
      {grants.length === 0 ? (
        <EmptyState
          icon={<KeyRound />}
          title="No extra permissions"
          description="Only the role decides what this person may do."
          action={addButton || undefined}
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y">
            {grants.map((grant) => (
              <li
                key={grant.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
              >
                <div className="min-w-0 flex-1 basis-60">
                  <div className="font-medium">
                    {describe(grant.permissionName)}
                  </div>
                  <p className="text-muted-foreground text-sm break-words">
                    {[
                      grant.reason,
                      `added by ${grant.grantedByName ?? "the system"}`,
                      formatDate(grant.createdAt),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {mayEdit && mayGrant(viewer, grant.permissionName) && (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Remove ${grant.permissionName}`}
                    onClick={() => setRemoving(grant)}
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {isAdding && (
        <AddGrantDialog employee={employee} onClose={() => setAdding(false)} />
      )}
      <ConfirmationDialog
        open={!!removing}
        onClose={() => setRemoving(undefined)}
        title="Remove this permission?"
        description={`"${describe(removing?.permissionName ?? "")}" is then allowed only if a role of ${employee.name} includes it.`}
        confirmText="Remove permission"
        typed={employee.name}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (removing)
            remove.mutate(removing.permissionName, {
              onSettled: () => setRemoving(undefined),
            });
        }}
      />
    </div>
  );
}
