import { ClipboardCheck } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function InspectionsPage() {
  return (
    <ModulePlaceholder
      title="Inspections"
      description="Vehicles to inspect and past inspections"
      icon={ClipboardCheck}
    />
  );
}
