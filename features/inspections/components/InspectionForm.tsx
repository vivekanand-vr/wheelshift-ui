"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  BackLink,
  Container,
  ErrorState,
  FieldInputs,
  FileUpload,
  FormServerError,
  PageHeader,
} from "@/components/common";
import { Error403 } from "@/components/error";
import { VehiclePicker, type VehicleOption } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormField, FormItem } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth";
import { useFileDetails, useVehicle } from "@/features/vehicles/api";
import { VehicleCell } from "@/features/vehicles/components/VehicleCell";
import type { Vehicle } from "@/features/vehicles/types";
import { UNSAVED_MESSAGE, useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import {
  inspectionPath,
  VEHICLE_KINDS,
  vehiclePath,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { problemsResolver } from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useCan } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { useInspection, useSaveInspection } from "../api";
import { INSPECTION_FIELDS } from "../fields";
import {
  checkInspection,
  inspectionChanges,
  requiredParts,
  toFormValues,
  type InspectionFormValues,
} from "../form";
import type { Inspection } from "../types";

function FormCard({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn("gap-5 p-6 lg:col-start-1", className)}>
      <h2 className="font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

interface InspectionFormBodyProps {
  kind: VehicleKind;
  vehicleId: number;
  inspection?: Inspection;
  /** The vehicle, or the picker for it */
  vehicle: ReactNode;
  back: string;
}

function InspectionFormBody({
  kind,
  vehicleId,
  inspection,
  vehicle,
  back,
}: InspectionFormBodyProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { mutateAsync: save } = useSaveInspection(kind, inspection?.id);
  const [uploads, setUploads] = useState({ photos: false, report: false });
  const isUploading = uploads.photos || uploads.report;

  // The state at the start: a refresh must not change what counts as edited
  const [initial] = useState(() => toFormValues(kind, inspection));
  const saved = inspection ? initial : undefined;
  const form = useForm<InspectionFormValues>({
    defaultValues: initial,
    resolver: problemsResolver((values) =>
      checkInspection(kind, values, saved)
    ),
  });
  const { isSubmitting, isDirty, isSubmitSuccessful, errors } = form.formState;
  useUnsavedWarning(
    (isDirty || isUploading) && !isSubmitting && !isSubmitSuccessful
  );

  const submit = async (values: InspectionFormValues) => {
    const changes = inspectionChanges(kind, values, saved);
    if (inspection && Object.keys(changes).length === 0) {
      router.push(back);
      return;
    }
    try {
      const result = await save({
        ...requiredParts(kind, vehicleId, values),
        ...changes,
        // For cars the API sets the inspector itself
        ...(kind === "motorcycle" &&
          !inspection && { inspectorId: user?.employeeId }),
      });
      const newlyFailed =
        result.passed === false && inspection?.passed !== false;
      toast.success(inspection ? "Changes saved" : "Inspection saved", {
        description: newlyFailed
          ? "Store managers have been notified."
          : undefined,
      });
      router.push(inspectionPath(kind, result.id));
    } catch (error) {
      applyServerErrors(form, error, {
        FUTURE_INSPECTION_DATE: "values.inspectionDate",
      });
    }
  };

  const fields = INSPECTION_FIELDS[kind];
  const files = (name: "photos" | "report", title: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <p className="text-sm font-medium">{title}</p>
          <FileUpload
            label={
              name === "photos"
                ? "Add photos"
                : field.value.length > 0
                  ? "Replace report"
                  : "Add report"
            }
            kind={name === "photos" ? "images" : "documents"}
            multiple={name === "photos"}
            value={field.value}
            onChange={field.onChange}
            onUploadingChange={(busy) =>
              setUploads((current) => ({ ...current, [name]: busy }))
            }
          />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(submit)}
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <FormCard title="Vehicle">
          {vehicle}
          <FieldInputs fields={fields.date} />
        </FormCard>
        <FormCard title="Checklist">
          <FieldInputs fields={fields.checklist} />
        </FormCard>
        {/* Beside the form on a wide screen, between its parts on a phone */}
        <FormCard
          title="Photos and report"
          className="lg:col-start-2 lg:row-span-4 lg:row-start-1"
        >
          {files("photos", "Photos")}
          {files("report", "Report file")}
          {fields.report.length > 0 && (
            <FieldInputs fields={fields.report} className="sm:grid-cols-1" />
          )}
        </FormCard>
        <FormCard title="Repairs">
          <FieldInputs fields={fields.repairs} />
        </FormCard>
        <FormCard title="Result">
          <FieldInputs fields={fields.result} />
        </FormCard>

        <div className="space-y-3 lg:col-start-1">
          <FormServerError />
          {Object.keys(errors).some((key) => key !== "root") && (
            <p role="alert" className="text-destructive text-sm">
              Some fields need your attention.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                if (!isDirty || window.confirm(UNSAVED_MESSAGE))
                  router.push(back);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || isUploading}>
              {isUploading
                ? "Uploading…"
                : isSubmitting
                  ? "Saving…"
                  : inspection
                    ? "Save changes"
                    : "Save inspection"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}

const toOption = (vehicle: Vehicle): VehicleOption => ({
  type: VEHICLE_KINDS[vehicle.kind].type,
  id: vehicle.id,
  name: vehicle.name,
  registrationNumber: vehicle.registrationNumber,
});

interface NewInspectionProps {
  /** The vehicle to inspect, when the user comes from one */
  preset?: { kind: VehicleKind; id: number };
}

export function NewInspection({ preset }: NewInspectionProps) {
  const can = useCan();
  const {
    data: given,
    error,
    refetch,
  } = useVehicle(preset?.kind ?? "car", preset?.id ?? 0, !!preset);
  // undefined: nothing chosen here yet, so the given vehicle counts
  const [picked, setPicked] = useState<VehicleOption | null>();

  // Nobody inspects a sold vehicle, so the API does not offer it
  const forbidden =
    given && !given.allowedActions.includes("CREATE_INSPECTION");
  if (!can("inspections:create") || forbidden) return <Error403 />;

  const back = preset
    ? { href: vehiclePath(preset.kind, preset.id), label: given?.name }
    : { href: "/inspections/queue", label: "Inspections" };
  const option = picked !== undefined ? picked : given ? toOption(given) : null;
  const kind = option?.type === "MOTORCYCLE" ? "motorcycle" : "car";
  const isLoading = !!preset && !given;

  const picker = (
    <div className="space-y-2">
      <Label htmlFor="inspection-vehicle">Car or motorcycle*</Label>
      <VehiclePicker
        id="inspection-vehicle"
        only="unsold"
        value={option}
        onChange={setPicked}
        clearable={false}
      />
      <p className="text-muted-foreground text-sm">
        You are recorded as the inspector.
      </p>
    </div>
  );

  return (
    <Container>
      <BackLink href={back.href} label={back.label ?? "Vehicle"} />
      <PageHeader title="New inspection" />
      {error ? (
        <ErrorState
          error={error}
          noun="this vehicle"
          onRetry={() => refetch()}
        />
      ) : isLoading ? (
        <Skeleton className="h-96" />
      ) : option ? (
        // Cars and motorcycles have different fields, so each its own form
        <InspectionFormBody
          key={kind}
          kind={kind}
          vehicleId={option.id}
          vehicle={picker}
          back={back.href}
        />
      ) : (
        <Card className="gap-5 p-6">
          <h2 className="font-semibold">Vehicle</h2>
          {picker}
        </Card>
      )}
    </Container>
  );
}

interface EditInspectionProps {
  kind: VehicleKind;
  id: number;
}

export function EditInspection({ kind, id }: EditInspectionProps) {
  const can = useCan();
  const { data, error, refetch } = useInspection(kind, id);
  // The name of the report file; without it the form still works
  const { data: files, isLoading: isLoadingFiles } = useFileDetails(
    data?.report.map(({ fileId }) => fileId) ?? []
  );
  const back = inspectionPath(kind, id);

  if (!can("inspections:update")) return <Error403 />;

  return (
    <Container>
      <BackLink href={back} label="Inspection" />
      <PageHeader title="Edit inspection" />
      {error ? (
        <ErrorState
          error={error}
          noun="this inspection"
          onRetry={() => refetch()}
        />
      ) : !data || isLoadingFiles ? (
        <Skeleton className="h-96" />
      ) : (
        <InspectionFormBody
          key={id}
          kind={kind}
          vehicleId={data.vehicleId}
          inspection={{
            ...data,
            report: data.report.map((file) => ({
              ...file,
              name: files?.[0]?.originalFilename,
            })),
          }}
          vehicle={
            <VehicleCell kind={kind} id={data.vehicleId} vin={data.vin} />
          }
          back={back}
        />
      )}
    </Container>
  );
}
