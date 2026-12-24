import type { Metadata } from "next";
import { LeadDetail } from "@/features/leads";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LeadDetail id={Number(id)} />;
}
