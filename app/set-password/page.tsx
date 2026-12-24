import type { Metadata } from "next";
import { Suspense } from "react";
import { SetPasswordFeature } from "@/features/auth";

export const metadata: Metadata = {
  title: "Set your password",
  // The address holds a secret, which must not reach other sites
  referrer: "no-referrer",
};

export default function SetPasswordPage() {
  return (
    // The token is read from the URL, which needs a boundary
    <Suspense>
      <SetPasswordFeature invited />
    </Suspense>
  );
}
