import { Car } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function CarsPage() {
  return (
    <ModulePlaceholder
      title="Cars"
      description="Cars in stock, reserved and sold"
      icon={Car}
    />
  );
}
