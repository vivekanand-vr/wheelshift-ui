import type { Metadata } from "next";
import { CalendarFeature } from "@/features/calendar";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return <CalendarFeature />;
}
