import type { Metadata } from "next";
import { LocationsFeature } from "@/features/locations";

export const metadata: Metadata = { title: "Locations" };

export default function LocationsPage() {
  return <LocationsFeature />;
}
