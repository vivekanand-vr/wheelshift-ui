"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { EntityPicker, PickerRow } from "@/components/pickers/EntityPicker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { VehicleKind } from "@/lib/constants/vehicles";
import { enumLabel } from "@/lib/format";
import { Can } from "@/lib/rbac";
import {
  fetchMakes,
  fetchModelNames,
  fetchVariants,
  type VehicleModel,
} from "../api";
import { ModelFormDialog } from "./ModelFormDialog";

export type ModelOption = Pick<VehicleModel, "id" | "make" | "model"> &
  Partial<VehicleModel>;

interface ModelPickerProps {
  kind: VehicleKind;
  value: ModelOption | null;
  onChange: (model: ModelOption | null) => void;
  invalid?: boolean;
}

const matching = (names: string[], text: string) =>
  names.filter((name) => name.toLowerCase().includes(text.toLowerCase()));

const variantName = ({ variant, year }: ModelOption) =>
  [variant, year].filter(Boolean).join(", ") || "Standard";

/** Make → model → variant. The last one decides the model of the vehicle. */
export function ModelPicker({
  kind,
  value,
  onChange,
  invalid,
}: ModelPickerProps) {
  const client = useQueryClient();
  const [make, setMake] = useState<string | null>(value?.make ?? null);
  const [name, setName] = useState<string | null>(value?.model ?? null);
  const [adding, setAdding] = useState(false);

  const chooseMake = (next: string | null) => {
    setMake(next);
    setName(null);
    onChange(null);
  };

  const chooseName = async (next: string | null) => {
    setName(next);
    onChange(null);
    if (!make || !next) return;
    // Nothing to choose when there is only one variant
    const variants = await client
      .fetchQuery({
        queryKey: ["picker", "models", kind, make, next, ""],
        queryFn: () => fetchVariants(kind, make, next),
      })
      .catch(() => []); // the variant picker shows the error
    if (variants.length === 1) onChange(variants[0]);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="model-make">
            <span>
              Make
              <span aria-hidden className="text-destructive">
                *
              </span>
            </span>
          </Label>
          <EntityPicker<string>
            id="model-make"
            placeholder="Select make"
            searchPlaceholder="Search makes"
            aria-invalid={invalid && !make}
            value={make}
            onChange={chooseMake}
            queryKey={["models", kind, "makes"]}
            search={async (text) => matching(await fetchMakes(kind), text)}
            getKey={(item) => item}
            getLabel={(item) => item}
            renderItem={(item) => item}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="model-name">
            <span>
              Model
              <span aria-hidden className="text-destructive">
                *
              </span>
            </span>
          </Label>
          <EntityPicker<string>
            id="model-name"
            placeholder={make ? "Select model" : "Select a make first"}
            searchPlaceholder="Search models"
            aria-invalid={invalid && !!make && !name}
            disabled={!make}
            value={name}
            onChange={(next) => void chooseName(next)}
            queryKey={["models", kind, make]}
            search={async (text) =>
              matching(await fetchModelNames(kind, make!), text)
            }
            getKey={(item) => item}
            getLabel={(item) => item}
            renderItem={(item) => item}
          />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="model-variant">
            <span>
              Variant
              <span aria-hidden className="text-destructive">
                *
              </span>
            </span>
          </Label>
          <EntityPicker<ModelOption>
            id="model-variant"
            placeholder={name ? "Select variant" : "Select a model first"}
            searchPlaceholder="Search variants"
            aria-invalid={invalid && !!name && !value}
            disabled={!name}
            value={value}
            onChange={onChange}
            queryKey={["models", kind, make, name]}
            search={async (text) =>
              (await fetchVariants(kind, make!, name!)).filter(
                (item) => matching([variantName(item)], text).length > 0
              )
            }
            getKey={(item) => item.id}
            getLabel={variantName}
            renderItem={(item) => (
              <PickerRow
                title={variantName(item)}
                detail={[item.fuelType, item.transmissionType]
                  .filter(Boolean)
                  .map(enumLabel)
                  .join(", ")}
                aside={item.bodyType ?? enumLabel(item.vehicleType)}
              />
            )}
          />
        </div>
      </div>

      <Can permission="vehicle-models:write">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setAdding(true)}
        >
          <Plus />
          Add a missing model
        </Button>
      </Can>
      {adding && (
        <ModelFormDialog
          kind={kind}
          defaults={{ make: make ?? undefined, model: name ?? undefined }}
          onClose={() => setAdding(false)}
          onSaved={(model) => {
            setMake(model.make);
            setName(model.model);
            onChange(model);
          }}
        />
      )}
    </div>
  );
}
