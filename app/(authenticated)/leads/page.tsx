import { MessageSquare } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function LeadsPage() {
  return (
    <ModulePlaceholder
      title="Leads"
      description="Client inquiries and their follow-ups"
      icon={MessageSquare}
    />
  );
}
