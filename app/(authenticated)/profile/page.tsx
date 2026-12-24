import type { Metadata } from "next";
import { ProfileFeature } from "@/features/profile";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <ProfileFeature />;
}
