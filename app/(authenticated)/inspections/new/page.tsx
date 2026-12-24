import type { Metadata } from "next";
import { NewInspection } from "@/features/inspections";

export const metadata: Metadata = { title: "New inspection" };

/** `?car=22` or `?motorcycle=14` starts with that vehicle. */
export default async function NewInspectionPage({
  searchParams,
}: {
  searchParams: Promise<{ car?: string; motorcycle?: string }>;
}) {
  const { car, motorcycle } = await searchParams;
  const preset = car
    ? ({ kind: "car", id: Number(car) } as const)
    : motorcycle
      ? ({ kind: "motorcycle", id: Number(motorcycle) } as const)
      : undefined;
  return <NewInspection preset={preset} />;
}
