import type { Metadata } from "next";
import { ClientsFeature } from "@/features/clients";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return <ClientsFeature />;
}
