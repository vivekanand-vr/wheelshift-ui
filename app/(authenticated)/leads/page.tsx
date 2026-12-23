import type { Metadata } from "next";
import { LeadsFeature } from "@/features/leads";

export const metadata: Metadata = { title: "Leads" };

export default function LeadsPage() {
  return <LeadsFeature />;
}
