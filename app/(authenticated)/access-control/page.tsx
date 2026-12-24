import type { Metadata } from "next";
import { AccessMatrix } from "@/features/access-control";

export const metadata: Metadata = { title: "Roles and permissions" };

export default function AccessControlPage() {
  return <AccessMatrix />;
}
