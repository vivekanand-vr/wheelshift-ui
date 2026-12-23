"use client";

import { RecordFormDialog } from "@/components/common";
import { VEHICLE_KINDS, type VehicleKind } from "@/lib/constants/vehicles";
import { useSaveModel, type VehicleModel } from "../api";
import { MODEL_FIELDS } from "../fields";

interface ModelFormDialogProps {
  kind: VehicleKind;
  /** The model to edit; without it the dialog adds one */
  model?: VehicleModel;
  /** What is already known about a new model */
  defaults?: { make?: string; model?: string };
  onClose: () => void;
  onSaved?: (model: VehicleModel) => void;
}

export function ModelFormDialog({
  kind,
  model,
  defaults,
  onClose,
  onSaved,
}: ModelFormDialogProps) {
  const { mutateAsync } = useSaveModel(kind, model?.id);
  const { noun } = VEHICLE_KINDS[kind];

  return (
    <RecordFormDialog
      onClose={onClose}
      title={model ? `Edit ${noun} model` : `Add ${noun} model`}
      description={`Shared by every ${noun} of this model`}
      fields={MODEL_FIELDS[kind]}
      record={model}
      defaults={defaults}
      image={{ idField: "modelImageId", urlField: "modelImageUrl" }}
      save={async (body) => onSaved?.(await mutateAsync(body))}
      fieldByCode={{ DUPLICATE_RESOURCE: "values.variant" }}
    />
  );
}
