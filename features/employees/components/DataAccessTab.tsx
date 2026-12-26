"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { MapPin, Plus } from "lucide-react";
import {
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  FieldInputs,
  FormDialog,
} from "@/components/common";
import { LocationPicker, type LocationOption } from "@/components/pickers";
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
  useDataLimits,
  useRemoveDataLimit,
  useSaveDataLimit,
  type DataLimit,
} from "@/features/access-control/api";
import {
  accessLock,
  checkConfirmation,
  confirmField,
  limitText,
} from "@/features/access-control/rules";
import { useAuth } from "@/features/auth";
import { useLocations } from "@/features/locations/api";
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

const TYPE: FieldDef = {
  name: "scopeType",
  label: "Limit by",
  type: "choice",
  options: ["LOCATION", "DEPARTMENT", "ASSIGNMENT"],
  required: true,
  buttons: true,
};
const DEPARTMENT: FieldDef = {
  name: "department",
  label: "Department",
  type: "text",
  required: true,
  maxLength: 128,
};
const EFFECT: FieldDef = {
  name: "effect",
  label: "They see",
  type: "choice",
  options: ["INCLUDE", "EXCLUDE"],
  required: true,
  buttons: true,
};
const NOTE: FieldDef = {
  name: "description",
  label: "Note",
  type: "text",
  maxLength: 512,
};

interface FormValues {
  location: LocationOption | null;
  values: FieldTexts;
}

interface LimitDialogProps {
  employee: Employee;
  /** The limit to change; its type and value are fixed */
  limit?: DataLimit;
  /** The limit in words */
  summary?: string;
  onClose: () => void;
}

function LimitDialog({ employee, limit, summary, onClose }: LimitDialogProps) {
  const { mutateAsync } = useSaveDataLimit(employee.id, limit?.id);
  const [confirm] = useState(() => confirmField(employee.name));

  /** The inputs that count for a type of limit */
  const fieldsOf = (type: string) => [
    ...(limit ? [] : [TYPE]),
    ...(!limit && type === "DEPARTMENT" ? [DEPARTMENT] : []),
    // "All except their own records" would make no sense
    ...(type === "ASSIGNMENT" ? [] : [EFFECT]),
    NOTE,
    confirm,
  ];

  const form = useForm<FormValues>({
    defaultValues: {
      location: null,
      values: toTexts(
        [TYPE, DEPARTMENT, EFFECT, NOTE, confirm],
        limit ?? { scopeType: "LOCATION", effect: "INCLUDE" }
      ),
    },
    resolver: problemsResolver(({ location, values }) => ({
      ...checkFields(fieldsOf(values.scopeType), values),
      ...(!limit &&
        values.scopeType === "LOCATION" &&
        !location && { location: "Choose a location" }),
      ...checkConfirmation(employee.name, values.confirm),
    })),
  });
  const type = useWatch({ control: form.control, name: "values.scopeType" });

  const submit = async ({ location, values }: FormValues) => {
    const newValue =
      type === "LOCATION"
        ? String(location?.id)
        : type === "DEPARTMENT"
          ? values.department.trim()
          : "OWN";
    try {
      await mutateAsync({
        scopeType: type as DataLimit["scopeType"],
        scopeValue: limit?.scopeValue ?? newValue,
        effect: (limit || type !== "ASSIGNMENT"
          ? values.effect
          : "INCLUDE") as DataLimit["effect"],
        description: values.description.trim(),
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
      title={limit ? "Edit limit" : "Add a limit"}
      description={
        summary ?? `Which records ${employee.name} sees and works with`
      }
    >
      {!limit && <FieldInputs fields={[TYPE]} columns={1} />}
      {!limit && type === "LOCATION" && (
        <FormField
          control={form.control}
          name="location"
          render={({ field, fieldState }) => (
            <FormItem className="min-w-0">
              <FormLabel htmlFor="limit-location">
                <span>
                  Location
                  <span aria-hidden className="text-destructive">
                    *
                  </span>
                </span>
              </FormLabel>
              <LocationPicker
                id="limit-location"
                allowFull
                value={field.value}
                onChange={field.onChange}
                aria-invalid={fieldState.invalid}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      {type === "ASSIGNMENT" && (
        <p className="text-muted-foreground text-sm">
          Leads and tasks assigned to them, their own sales, and their clients.
        </p>
      )}
      <FieldInputs
        fields={fieldsOf(type).filter((field) => field !== TYPE)}
        columns={1}
      />
    </FormDialog>
  );
}

export function DataAccessTab({ employee }: { employee: Employee }) {
  const can = useCan();
  const viewer = useAuth().user ?? {};
  const { data: limits, error, refetch } = useDataLimits(employee.id);
  const { data: locations } = useLocations();
  const remove = useRemoveDataLimit(employee.id);
  const [editing, setEditing] = useState<DataLimit | "new">();
  const [removing, setRemoving] = useState<DataLimit>();

  if (error)
    return (
      <ErrorState error={error} noun="data access" onRetry={() => refetch()} />
    );
  if (!limits) return <Skeleton className="h-40" />;

  const lock = accessLock(viewer, employee);
  const mayEdit = can("rbac:scopes:manage") && !lock;
  const isUnlimited = !!employee.roles?.includes("SUPER_ADMIN");
  const textOf = (limit: DataLimit) =>
    limitText(
      limit,
      locations?.find(({ id }) => String(id) === limit.scopeValue)?.name
    );
  const addButton = mayEdit && !isUnlimited && (
    <Button onClick={() => setEditing("new")}>
      <Plus />
      Add limit
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {lock ??
            (isUnlimited
              ? "Limits do not apply to a super admin."
              : "Limits narrow what the role shows. A record must fit all of them.")}
        </p>
        {limits.length > 0 && addButton}
      </div>
      {limits.length === 0 ? (
        <EmptyState
          icon={<MapPin />}
          title="No limits"
          description="This person sees every record that their role allows."
          action={addButton || undefined}
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y">
            {limits.map((limit) => (
              <li
                key={limit.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
              >
                <div className="min-w-0 flex-1 basis-60">
                  <div className="font-medium">{textOf(limit)}</div>
                  <p className="text-muted-foreground text-sm break-words">
                    {[limit.description, formatDate(limit.createdAt)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {mayEdit && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Edit: ${textOf(limit)}`}
                      onClick={() => setEditing(limit)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Remove: ${textOf(limit)}`}
                      onClick={() => setRemoving(limit)}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {editing && (
        <LimitDialog
          employee={employee}
          limit={editing === "new" ? undefined : editing}
          summary={editing === "new" ? undefined : textOf(editing)}
          onClose={() => setEditing(undefined)}
        />
      )}
      <ConfirmationDialog
        open={!!removing}
        onClose={() => setRemoving(undefined)}
        title="Remove this limit?"
        description={`"${removing ? textOf(removing) : ""}" no longer applies, so ${employee.name} may see more records.`}
        confirmText="Remove limit"
        typed={employee.name}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (removing)
            remove.mutate(removing.id, {
              onSettled: () => setRemoving(undefined),
            });
        }}
      />
    </div>
  );
}
