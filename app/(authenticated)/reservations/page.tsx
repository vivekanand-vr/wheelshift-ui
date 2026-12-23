import { CalendarCheck } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function ReservationsPage() {
  return (
    <ModulePlaceholder
      title="Reservations"
      description="Vehicles held for clients"
      icon={CalendarCheck}
    />
  );
}
