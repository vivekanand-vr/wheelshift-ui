import type { Metadata } from "next";
import { ForgotPasswordFeature } from "@/features/auth";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordFeature />;
}
