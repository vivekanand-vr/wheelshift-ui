import { BookOpen } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function VehicleModelsPage() {
  return (
    <ModulePlaceholder
      title="Vehicle models"
      description="The catalogue of makes, models and variants"
      icon={BookOpen}
    />
  );
}
