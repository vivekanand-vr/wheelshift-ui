import { UserCircle } from "lucide-react";
import { ModulePlaceholder } from "@/components/common";

export default function ProfilePage() {
  return (
    <ModulePlaceholder
      title="Profile"
      description="Your details and password"
      icon={UserCircle}
    />
  );
}
