import { ScrollText } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function AuditLogPage() {
  return (
    <ModulePlaceholder
      title="Audit log"
      description="Who changed what, and when"
      icon={ScrollText}
    />
  );
}
