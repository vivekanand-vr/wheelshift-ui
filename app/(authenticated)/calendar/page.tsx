import { Calendar as CalendarIcon } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function CalendarPage() {
  return (
    <ModulePlaceholder
      title="Calendar"
      description="Appointments, test drives and deliveries"
      icon={CalendarIcon}
    />
  );
}
