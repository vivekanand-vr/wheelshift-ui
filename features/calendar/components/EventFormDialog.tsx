"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormDialog,
  Warning,
  type UploadedFile,
} from "@/components/common";
import {
  ClientPicker,
  EmployeePicker,
  VehiclePicker,
  type ClientOption,
  type EmployeeOption,
  type VehicleOption,
} from "@/components/pickers";
import { Button } from "@/components/ui/button";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/features/auth";
import { summaryOption, toFiles, vehicleIdOf } from "@/features/vehicles/utils";
import {
  checkFields,
  problemsResolver,
  today,
  toRequest,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useSaveEvent, useVehicleEvents, type CalendarEvent } from "../api";
import {
  EVENT_FIELDS,
  nameOf,
  newTimes,
  shiftEnd,
  timesOf,
  typeOf,
} from "../utils";

const FIELDS = Object.values(EVENT_FIELDS).flat();
const MAX_ATTENDEES = 50; // as in the API

interface FormValues {
  values: FieldTexts;
  vehicle: VehicleOption | null;
  client: ClientOption | null;
  attendees: EmployeeOption[];
  files: UploadedFile[];
}

const idsOf = (people: EmployeeOption[]) => people.map(({ id }) => id);

interface AttendeesInputProps {
  value: EmployeeOption[];
  onChange: (attendees: EmployeeOption[]) => void;
}

function AttendeesInput({ value, onChange }: AttendeesInputProps) {
  return (
    <div className="space-y-2">
      <EmployeePicker
        id="event-attendees"
        placeholder="Add an employee"
        meLabel="Add me"
        value={null}
        onChange={(employee) => {
          if (employee && !idsOf(value).includes(employee.id))
            onChange([...value, employee]);
        }}
        disabled={value.length >= MAX_ATTENDEES}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map(({ id, name }) => (
            <li
              key={id}
              className="bg-muted flex items-center gap-1 rounded-md py-0.5 pr-0.5 pl-2.5 text-sm"
            >
              {name}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-7"
                aria-label={`Remove ${name}`}
                onClick={() => onChange(value.filter((one) => one.id !== id))}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface EventFormDialogProps {
  /** The appointment to edit; without it the dialog adds one */
  event?: CalendarEvent;
  /** Day of a new one */
  day?: string;
  onClose: () => void;
}

export function EventFormDialog({ event, day, onClose }: EventFormDialogProps) {
  const { user } = useAuth();
  const { mutateAsync } = useSaveEvent(event?.id);
  const [isUploading, setUploading] = useState(false);
  const [initial] = useState<FormValues>(() => ({
    values: toTexts(
      FIELDS,
      event
        ? { ...event, title: nameOf(event), type: typeOf(event.type) }
        : { type: "TEST_DRIVE", ...newTimes(day ?? today()) }
    ),
    vehicle: summaryOption(event?.vehicle) ?? null,
    client: event?.clientId
      ? { id: event.clientId, name: event.clientName ?? "" }
      : null,
    attendees: event
      ? (event.attendees ?? []).map(({ id, name }) => ({
          id: id!,
          name: name ?? "",
        }))
      : user
        ? [{ id: user.employeeId, name: user.name }]
        : [],
    files: toFiles(event?.attachmentFileIds, event?.attachmentFileUrls),
  }));
  const saved = event && initial.values;

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver(({ values }) => ({
      ...(values.endTime &&
        values.endTime <= values.startTime && {
          "values.endTime": "End must be after the start",
        }),
      ...checkFields(FIELDS, values, saved),
    })),
  });

  // The end moves along with the start
  const start = useWatch({ control: form.control, name: "values.startTime" });
  const vehicle = useWatch({ control: form.control, name: "vehicle" });
  const lastStart = useRef(start);
  useEffect(() => {
    if (!start || start === lastStart.current) return;
    const end = form.getValues("values.endTime");
    const moved = shiftEnd(lastStart.current, start, end);
    lastStart.current = start;
    if (moved !== end)
      form.setValue("values.endTime", moved, { shouldDirty: true });
  }, [start, form]);

  const others = useVehicleEvents(
    vehicle ? vehicleIdOf(vehicle) : {},
    start.slice(0, 10),
    event?.id
  );

  const submit = async (input: FormValues) => {
    const body = toRequest(FIELDS, input.values, saved);
    if (input.vehicle && input.vehicle !== initial.vehicle)
      Object.assign(body, vehicleIdOf(input.vehicle));
    if (input.client?.id !== initial.client?.id)
      body.clientId = input.client?.id;
    const attendees = idsOf(input.attendees);
    if (!event || attendees.join() !== idsOf(initial.attendees).join())
      body.attendeeIds = attendees;
    const files = input.files.map((file) => file.fileId);
    if (files.join() !== initial.files.map((file) => file.fileId).join())
      body.attachmentFileIds = files;
    try {
      if (Object.keys(body).length > 0) {
        // The API wants type and start with every update
        await mutateAsync({
          type: event?.type,
          startTime: new Date(input.values.startTime).toISOString(),
          ...body,
        });
      }
      onClose();
    } catch (error) {
      applyServerErrors(form, error, { INVALID_END_TIME: "values.endTime" });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={event ? "Edit appointment" : "New appointment"}
      description="Attendees get a reminder before it starts"
    >
      <FieldInputs fields={EVENT_FIELDS.title} className="sm:grid-cols-1" />
      <FieldInputs fields={EVENT_FIELDS.type} className="sm:grid-cols-1" />
      <FieldInputs fields={EVENT_FIELDS.times} />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="vehicle"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel htmlFor="event-vehicle">Vehicle</FormLabel>
              <VehiclePicker
                id="event-vehicle"
                value={field.value}
                onChange={field.onChange}
                // The API can change a saved vehicle but not remove it
                clearable={!initial.vehicle}
                aria-invalid={!!fieldState.error}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel htmlFor="event-client">Client</FormLabel>
              <ClientPicker
                id="event-client"
                value={field.value}
                onChange={field.onChange}
                clearable={!initial.client}
                aria-invalid={!!fieldState.error}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      {others.length > 0 && (
        <Warning>
          <span>
            This vehicle has other appointments on that day:{" "}
            {others
              .map((other) => `${timesOf(other)} ${nameOf(other)}`)
              .join("; ")}
          </span>
        </Warning>
      )}
      <FormField
        control={form.control}
        name="attendees"
        render={({ field }) => (
          <FormItem>
            <FormLabel htmlFor="event-attendees">Attendees</FormLabel>
            <AttendeesInput value={field.value} onChange={field.onChange} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FieldInputs fields={EVENT_FIELDS.place} className="sm:grid-cols-1" />
      <FieldInputs fields={EVENT_FIELDS.notes} />
      <FormField
        control={form.control}
        name="files"
        render={({ field }) => (
          <FormItem>
            <p className="text-sm font-medium">Attachments</p>
            <FileUpload
              label="Add files"
              kind="documents"
              multiple
              value={field.value}
              onChange={field.onChange}
              onUploadingChange={setUploading}
            />
          </FormItem>
        )}
      />
    </FormDialog>
  );
}
