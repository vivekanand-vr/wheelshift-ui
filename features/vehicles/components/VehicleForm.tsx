"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  useForm,
  useFormContext,
  useWatch,
  type FieldPath,
} from "react-hook-form";
import {
  BackLink,
  Container,
  ErrorState,
  FieldInputs,
  FileUpload,
  FormServerError,
  PageHeader,
  SectionCard,
} from "@/components/common";
import { LocationPicker } from "@/components/pickers";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Error403 } from "@/components/error";
import { ModelPicker } from "@/features/vehicle-models/components/ModelPicker";
import { UNSAVED_MESSAGE, useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { getApiErrorInfo, getApiErrorMessage } from "@/lib/api";
import {
  VEHICLE_KINDS,
  vehiclePath,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { formatField, problemsResolver, type FieldDef } from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { formatMoney, formatPercent } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { useSaveVehicle, useVehicle } from "../api";
import { PURCHASE_PRICE, type FieldGroup } from "../fields";
import {
  checkVehicle,
  formFields,
  toFormValues,
  vehicleRequest,
  type VehicleFormValues,
} from "../form";
import type { Vehicle } from "../types";
import { marginOf } from "../utils";
import { FeaturePairs } from "./FeaturePairs";

type Path = FieldPath<VehicleFormValues>;

interface Section {
  id: string;
  title: string;
  /** Checked before the next step */
  paths: Path[];
  content: ReactNode;
}

const pathsOf = (fields: readonly FieldDef[]) =>
  fields.map(({ name }): Path => `values.${name}`);

/** Live margin, for those who may see the purchase price */
function Margin() {
  const values = useWatch<VehicleFormValues, "values">({ name: "values" });
  const number = (text?: string) =>
    text?.trim() && !Number.isNaN(Number(text)) ? Number(text) : undefined;
  const margin = marginOf(
    number(values.sellingPrice),
    number(values[PURCHASE_PRICE])
  );
  return (
    <p className="text-sm">
      Margin:{" "}
      <span
        className={cn(
          "font-medium tabular-nums",
          margin && margin.amount < 0 && "text-destructive"
        )}
      >
        {margin
          ? `${formatMoney(margin.amount)} (${formatPercent(margin.percent)} of the selling price)`
          : "enter both prices"}
      </span>
    </p>
  );
}

/** The first group is open; the others only matter now and then. */
function SpecGroups({ groups }: { groups: FieldGroup[] }) {
  const { errors } = useFormContext<VehicleFormValues>().formState;
  const [open, setOpen] = useState<string[]>([]);
  const [first, ...rest] = groups;
  const withErrors = rest
    .filter(({ fields }) => fields.some(({ name }) => errors.values?.[name]))
    .map(({ title }) => title);

  return (
    <div className="space-y-4">
      <FieldInputs fields={first.fields} />
      {rest.length > 0 && (
        <Accordion
          type="multiple"
          value={[...new Set([...open, ...withErrors])]}
          onValueChange={setOpen}
        >
          {rest.map(({ title, fields }) => (
            <AccordionItem key={title} value={title}>
              <AccordionTrigger>{title}</AccordionTrigger>
              <AccordionContent className="p-1 pb-4">
                <FieldInputs fields={fields} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}

/** What was entered, before a new vehicle is saved */
function Review({ fields }: { fields: readonly FieldDef[] }) {
  const { model, values, photos, documents } =
    useFormContext<VehicleFormValues>().getValues();
  const rows = [
    {
      label: "Model",
      value: [model?.make, model?.model, model?.variant]
        .filter(Boolean)
        .join(" "),
    },
    ...fields
      .filter(({ name }) => values[name]?.trim())
      .map((field) => ({
        label: field.label,
        value: formatField(
          field,
          field.type === "boolean"
            ? values[field.name] === "true"
            : field.type === "money" ||
                field.type === "integer" ||
                field.type === "decimal"
              ? Number(values[field.name])
              : values[field.name]
        ),
      })),
    { label: "Photos", value: photos.length },
    { label: "Documents", value: documents.length },
  ];
  return (
    <dl className="bg-muted/50 grid gap-x-6 gap-y-3 rounded-md p-4 sm:grid-cols-3">
      {rows.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="text-sm break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function VehicleFormBody({
  kind,
  vehicle,
}: {
  kind: VehicleKind;
  vehicle?: Vehicle;
}) {
  const router = useRouter();
  const can = useCan();
  const seesCost = can("inventory:value");
  const editing = !!vehicle;
  const { noun, path } = VEHICLE_KINDS[kind];
  const { mutateAsync: save } = useSaveVehicle(kind, vehicle?.id);
  const back = vehicle ? vehiclePath(kind, vehicle.id) : path;

  const fields = useMemo(
    () => formFields(kind, { editing, seesCost }),
    [kind, editing, seesCost]
  );
  // The state at the start: a refresh must not change what counts as edited
  const [initial] = useState(() => toFormValues(fields.all, vehicle));

  const form = useForm<VehicleFormValues>({
    defaultValues: initial,
    resolver: problemsResolver((values) =>
      checkVehicle(fields.all, values, editing ? initial : undefined)
    ),
  });
  const { isSubmitting, isDirty, isSubmitSuccessful, errors } = form.formState;
  useUnsavedWarning(isDirty && !isSubmitting && !isSubmitSuccessful);

  const [step, setStep] = useState(0);

  const sections: Section[] = [
    {
      id: "model",
      title: "Model",
      paths: ["model"],
      content: (
        <FormField
          control={form.control}
          name="model"
          render={({ field, fieldState }) => (
            <FormItem>
              <ModelPicker
                kind={kind}
                value={field.value}
                onChange={field.onChange}
                invalid={!!fieldState.error}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
    {
      id: "identity",
      title: "Identity",
      paths: pathsOf(fields.identity),
      content: <FieldInputs fields={fields.identity} />,
    },
    {
      id: "specs",
      title: "Condition and specs",
      paths: [
        ...pathsOf(fields.specs.flatMap((group) => group.fields)),
        "features",
      ],
      content: (
        <div className="space-y-6">
          <SpecGroups groups={fields.specs} />
          {kind === "car" && <FeaturePairs />}
        </div>
      ),
    },
    {
      id: "price",
      title: "Price",
      paths: pathsOf(fields.price),
      content: (
        <div className="space-y-4">
          <FieldInputs fields={fields.price} />
          {seesCost && <Margin />}
        </div>
      ),
    },
    {
      id: "files",
      title: "Photos and documents",
      paths: ["photos", "documents"],
      content: (
        <div className="space-y-6">
          {(["photos", "documents"] as const).map((name) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium">
                    {name === "photos" ? "Photos" : "RC, insurance and others"}
                  </p>
                  <FileUpload
                    label={name === "photos" ? "Add photos" : "Add documents"}
                    kind={name === "photos" ? "images" : "documents"}
                    firstIsMain={name === "photos"}
                    multiple
                    value={field.value}
                    onChange={field.onChange}
                  />
                </FormItem>
              )}
            />
          ))}
        </div>
      ),
    },
  ];
  if (!editing) {
    sections.push({
      id: "location",
      title: "Location and review",
      paths: ["location"],
      content: (
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="location"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel htmlFor="vehicle-location">
                  <span>
                    Location
                    <span aria-hidden className="text-destructive">
                      *
                    </span>
                  </span>
                </FormLabel>
                <LocationPicker
                  id="vehicle-location"
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={!!fieldState.error}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <Review fields={fields.all} />
        </div>
      ),
    });
  }

  const isLast = step === sections.length - 1;

  const submit = async (values: VehicleFormValues) => {
    const body = vehicleRequest(
      kind,
      fields.all,
      values,
      editing ? initial : undefined
    );
    if (editing && Object.keys(body).length === 0) {
      router.push(back);
      return;
    }
    try {
      const saved = await save(body);
      router.push(vehiclePath(kind, saved.id));
    } catch (error) {
      // One code for both, so the message tells which one is taken
      const duplicate = getApiErrorMessage(error, "").includes("VIN")
        ? "values.vinNumber"
        : "values.registrationNumber";
      applyServerErrors(form, error, {
        DUPLICATE_RESOURCE: duplicate,
        LOCATION_FULL: "location",
      });
      if (getApiErrorInfo(error).status === undefined) return;
      const failed = sections.findIndex(({ paths }) =>
        paths.some((name) => form.getFieldState(name).error)
      );
      if (failed >= 0) setStep(failed);
    }
  };

  const next = async () => {
    if (await form.trigger(sections[step].paths, { shouldFocus: true })) {
      setStep(step + 1);
    }
  };

  const cancel = () => {
    if (!isDirty || window.confirm(UNSAVED_MESSAGE)) router.push(back);
  };

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      onClick={cancel}
      disabled={isSubmitting}
    >
      Cancel
    </Button>
  );

  return (
    <Container>
      <PageHeader
        back={{ href: back, label: vehicle?.name ?? VEHICLE_KINDS[kind].title }}
        title={editing ? `Edit ${noun}` : `Add ${noun}`}
        description={
          editing
            ? vehicle.name
            : `Step ${step + 1} of ${sections.length}: ${sections[step].title}`
        }
      />

      <Form {...form}>
        <form
          noValidate
          onSubmit={(event) => {
            if (editing || isLast) {
              void form.handleSubmit(submit)(event);
            } else {
              event.preventDefault(); // Enter goes to the next step
              void next();
            }
          }}
          className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[13rem_minmax(0,1fr)]"
        >
          {editing ? (
            <>
              <nav
                aria-label="Sections"
                className="sticky top-6 hidden flex-col gap-1 lg:flex"
              >
                {sections.map(({ id, title, paths }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(id)
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className={cn(
                      "text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring/50 cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]",
                      paths.some((name) => form.getFieldState(name).error) &&
                        "text-destructive"
                    )}
                  >
                    {title}
                  </button>
                ))}
              </nav>
              <div className="min-w-0 space-y-5">
                {sections.map(({ id, title, content }) => (
                  <SectionCard
                    key={id}
                    id={id}
                    title={title}
                    className="scroll-mt-6"
                  >
                    {content}
                  </SectionCard>
                ))}
                <Card className="sticky bottom-4 gap-3 px-5 py-3 shadow-lg">
                  <FormServerError />
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    {Object.keys(errors).some((key) => key !== "root") && (
                      <p
                        role="alert"
                        className="text-destructive mr-auto text-sm"
                      >
                        Some fields need your attention.
                      </p>
                    )}
                    {cancelButton}
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Saving…" : "Save changes"}
                    </Button>
                  </div>
                </Card>
              </div>
            </>
          ) : (
            <>
              <Progress
                value={((step + 1) / sections.length) * 100}
                aria-label={`Step ${step + 1} of ${sections.length}`}
                className="h-1.5 lg:hidden"
              />
              <ol className="hidden flex-col gap-1 lg:flex">
                {sections.map(({ id, title }, index) => (
                  <li
                    key={id}
                    aria-current={index === step ? "step" : undefined}
                    className={cn(
                      "text-muted-foreground flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                      index === step && "bg-accent text-link"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs",
                        index < step &&
                          "bg-success-soft text-success border-transparent",
                        index === step &&
                          "bg-primary text-primary-foreground border-transparent"
                      )}
                    >
                      {index < step ? (
                        <Check className="size-3.5" aria-label="Done" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    {title}
                  </li>
                ))}
              </ol>
              <div className="min-w-0 space-y-5">
                <SectionCard title={sections[step].title}>
                  {/* A new key keeps focus and state of steps apart */}
                  <div key={sections[step].id}>{sections[step].content}</div>
                  <FormServerError />
                </SectionCard>
                <div className="flex justify-between gap-3">
                  {step > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      disabled={isSubmitting}
                    >
                      Back
                    </Button>
                  ) : (
                    <span />
                  )}
                  <div className="flex gap-3">
                    {cancelButton}
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting
                        ? "Saving…"
                        : isLast
                          ? `Add ${noun}`
                          : "Next"}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </form>
      </Form>
    </Container>
  );
}

/** Adds a vehicle step by step. */
export function NewVehicle({ kind }: { kind: VehicleKind }) {
  const can = useCan();
  return can(VEHICLE_KINDS[kind].write) ? (
    <VehicleFormBody kind={kind} />
  ) : (
    <Error403 />
  );
}

/** Edits a vehicle on one page. */
export function EditVehicle({ kind, id }: { kind: VehicleKind; id: number }) {
  const { title, noun, path } = VEHICLE_KINDS[kind];
  const { data: vehicle, error, refetch } = useVehicle(kind, id);

  if (!vehicle) {
    return (
      <Container>
        <BackLink href={path} label={title} />
        {error ? (
          <ErrorState
            error={error}
            noun={`this ${noun}`}
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }
  // Sold vehicles are read-only, whoever asks
  if (!vehicle.allowedActions.includes("EDIT")) return <Error403 />;
  return <VehicleFormBody key={id} kind={kind} vehicle={vehicle} />;
}
