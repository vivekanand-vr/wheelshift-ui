"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Share2, X } from "lucide-react";
import { toast } from "sonner";
import {
  ConfirmationDialog,
  ErrorState,
  FieldInputs,
  FormServerError,
  ToneBadge,
} from "@/components/common";
import { EmployeePicker, type EmployeeOption } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth";
import { EmployeeName } from "@/features/employees/components/EmployeeName";
import {
  checkFields,
  problemsResolver,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { enumLabel } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import {
  useRoles,
  useShareRecord,
  useShares,
  useStopSharing,
  type Share,
  type SharedRecord,
} from "../api";
import { accessLock, mayShareWithRole } from "../rules";

const WITH: FieldDef = {
  name: "subjectType",
  label: "Share with",
  type: "choice",
  options: ["EMPLOYEE", "ROLE"],
  required: true,
  buttons: true,
};
const ACCESS: FieldDef = {
  name: "access",
  label: "Access",
  type: "choice",
  options: ["READ", "WRITE", "ADMIN"],
  required: true,
  buttons: true,
};
const REASON: FieldDef = {
  name: "reason",
  label: "Reason",
  type: "text",
  maxLength: 512,
};

interface FormValues {
  employee: EmployeeOption | null;
  values: FieldTexts;
}

const START: FormValues = {
  employee: null,
  values: {
    ...toTexts([WITH, ACCESS, REASON], {
      subjectType: "EMPLOYEE",
      access: "READ",
    }),
    role: "",
  },
};

interface RecordProps {
  type: SharedRecord;
  id: number;
}

function ShareForm({ type, id }: RecordProps) {
  const viewer = useAuth().user ?? {};
  const { data: roles = [] } = useRoles();
  const { mutateAsync } = useShareRecord(type, id);
  const roleField: FieldDef = {
    name: "role",
    label: "Role",
    type: "choice",
    options: roles
      .map(({ name }) => name)
      .filter((name) => mayShareWithRole(viewer, name)),
    required: true,
  };
  const form = useForm<FormValues>({
    defaultValues: START,
    resolver: problemsResolver(({ employee, values }) => {
      const toRole = values.subjectType === "ROLE";
      return {
        ...checkFields(
          [WITH, ACCESS, REASON, ...(toRole ? [roleField] : [])],
          values
        ),
        ...(!toRole && !employee && { employee: "Choose an employee" }),
      };
    }),
  });
  const toRole =
    useWatch({ control: form.control, name: "values.subjectType" }) === "ROLE";

  const submit = async ({ employee, values }: FormValues) => {
    const role = roles.find(({ name }) => name === values.role);
    try {
      await mutateAsync({
        subjectType: toRole ? "ROLE" : "EMPLOYEE",
        subjectId: (toRole ? role?.id : employee?.id) ?? 0,
        access: values.access as Share["access"],
        reason: values.reason.trim() || undefined,
      });
      form.reset(START);
    } catch (error) {
      applyServerErrors(form, error);
    }
  };

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-4 border-t pt-5"
        onSubmit={form.handleSubmit(submit)}
      >
        <FormServerError />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FieldInputs fields={[WITH]} columns={1} />
          {toRole ? (
            <FieldInputs fields={[roleField]} columns={1} />
          ) : (
            <FormField
              control={form.control}
              name="employee"
              render={({ field, fieldState }) => (
                <FormItem className="min-w-0">
                  <FormLabel htmlFor="share-employee">
                    <span>
                      Employee
                      <span aria-hidden className="text-destructive">
                        *
                      </span>
                    </span>
                  </FormLabel>
                  <EmployeePicker
                    id="share-employee"
                    meLabel={null}
                    isUnavailable={(employee) => !!accessLock(viewer, employee)}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>
        <FieldInputs fields={[ACCESS]} columns={1} />
        <p className="text-muted-foreground text-sm">
          Read opens this record. Write and Admin also allow editing it. Nobody
          can delete it by a share.
        </p>
        <FieldInputs fields={[REASON]} columns={1} />
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sharing…" : "Share"}
        </Button>
      </form>
    </Form>
  );
}

function ShareRow({ share, onRemove }: { share: Share; onRemove: () => void }) {
  const { data: roles } = useRoles();
  const role = roles?.find(({ id }) => id === share.subjectId);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">
          {share.subjectType === "ROLE" ? (
            `Everybody with the role ${enumLabel(role?.name)}`
          ) : (
            <EmployeeName id={share.subjectId} />
          )}
        </div>
        {share.reason && (
          <div className="text-muted-foreground text-xs break-words">
            {share.reason}
          </div>
        )}
      </div>
      <ToneBadge tone="info">{enumLabel(share.access)}</ToneBadge>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Remove this access"
        onClick={onRemove}
      >
        <X />
      </Button>
    </li>
  );
}

const ALL = "all";

function ShareDialog({
  type,
  id,
  onClose,
}: RecordProps & { onClose: () => void }) {
  const can = useCan();
  const { data: shares, error, refetch } = useShares(type, id);
  const stop = useStopSharing(type, id);
  const [removing, setRemoving] = useState<Share | typeof ALL>();
  const close = () => setRemoving(undefined);

  const copyLink = async () => {
    const { origin, pathname } = window.location;
    await navigator.clipboard.writeText(origin + pathname);
    toast.success("Link copied");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share access</DialogTitle>
          <DialogDescription>
            Opens this one record to people whose role or location would not
            show it. It does not appear in their lists, so send them the link.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <ErrorState
            error={error}
            noun="the shares"
            onRetry={() => refetch()}
          />
        ) : !shares ? (
          <Skeleton className="h-16" />
        ) : shares.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Not shared with anybody yet.
          </p>
        ) : (
          <ul className="divide-y" aria-label="Shared with">
            {shares.map((share) => (
              <ShareRow
                key={share.id}
                share={share}
                onRemove={() => setRemoving(share)}
              />
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={copyLink}>
            Copy link
          </Button>
          {can("rbac:acl:purge") && !!shares && shares.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRemoving(ALL)}
            >
              Remove all
            </Button>
          )}
        </div>
        <ShareForm type={type} id={id} />
        <ConfirmationDialog
          open={!!removing}
          onClose={close}
          title={
            removing === ALL ? "Remove all shares?" : "Remove this access?"
          }
          description="They can open the record only if their role and data access allow it."
          confirmText="Remove"
          isLoading={stop.isPending}
          onConfirm={() =>
            stop.mutate(removing === ALL ? undefined : removing?.id, {
              onSettled: close,
            })
          }
        />
      </DialogContent>
    </Dialog>
  );
}

/** Button of a record page, for users who may share it */
export function ShareAccess(record: RecordProps) {
  const can = useCan();
  const [isOpen, setOpen] = useState(false);
  if (!can("rbac:acl:manage")) return null;

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Share2 />
        Share access
      </Button>
      {isOpen && <ShareDialog {...record} onClose={() => setOpen(false)} />}
    </>
  );
}
