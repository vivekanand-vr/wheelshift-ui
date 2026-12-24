import type { Metadata } from "next";
import { PreferencesFeature } from "@/features/notifications";

export const metadata: Metadata = { title: "Notification settings" };

export default function NotificationSettingsPage() {
  return <PreferencesFeature />;
}
