import type { Metadata } from "next";
import { AuditLogFeature } from "@/features/audit-log";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditLogPage() {
  return <AuditLogFeature />;
}
