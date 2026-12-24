import type { Metadata } from "next";
import { NotificationsFeature } from "@/features/notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <NotificationsFeature />;
}
