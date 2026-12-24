import type { Metadata } from "next";
import { Suspense } from "react";
import { SetPasswordFeature } from "@/features/auth";

export const metadata: Metadata = {
  title: "Reset password",
  // The address holds a secret, which must not reach other sites
  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
  return (
    // The token is read from the URL, which needs a boundary
    <Suspense>
      <SetPasswordFeature />
    </Suspense>
  );
}
