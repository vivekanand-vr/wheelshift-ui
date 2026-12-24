import type { Metadata } from "next";
import { TemplatesFeature } from "@/features/templates";

export const metadata: Metadata = { title: "Notification templates" };

export default function TemplatesPage() {
  return <TemplatesFeature />;
}
