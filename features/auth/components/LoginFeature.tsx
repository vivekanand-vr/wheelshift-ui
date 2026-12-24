import type { LoginFeatureProps } from "../types";
import { AuthLayout } from "./AuthLayout";
import { LoginForm } from "./LoginForm";

export function LoginFeature({ onSuccess }: LoginFeatureProps) {
  return (
    <AuthLayout>
      <LoginForm onSuccess={onSuccess} />
    </AuthLayout>
  );
}
