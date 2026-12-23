import { MailOpen } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function NotificationTemplatesPage() {
  return (
    <ModulePlaceholder
      title="Notification templates"
      description="Texts of the notifications the system sends"
      icon={MailOpen}
    />
  );
}
