"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, KeyRound, LogOut, Moon, Sun } from "lucide-react";
import {
  ConfirmationDialog,
  Container,
  ErrorState,
  PageHeader,
  SideCard,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/lib/theme";
import { useMyProfile, useSignOutEverywhere } from "../api";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { PhonesCard } from "./PhonesCard";
import { ProfileForm } from "./ProfileForm";

const THEMES = [
  { mode: "light", label: "Light", icon: Sun },
  { mode: "dark", label: "Dark", icon: Moon },
] as const;

export function ProfileFeature() {
  const { data: employee, error, refetch } = useMyProfile();
  const { mode, setTheme } = useTheme();
  const signOut = useSignOutEverywhere();
  const [dialog, setDialog] = useState<"password" | "sign-out">();
  const close = () => setDialog(undefined);

  return (
    <Container className="space-y-4">
      <PageHeader title="Profile" description="Your details and settings" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {employee ? (
          <ProfileForm employee={employee} />
        ) : error ? (
          <ErrorState
            error={error}
            noun="your profile"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
        <div className="space-y-4">
          <SideCard title="Security">
            <Button variant="outline" onClick={() => setDialog("password")}>
              <KeyRound />
              Change password
            </Button>
            <Button variant="outline" onClick={() => setDialog("sign-out")}>
              <LogOut />
              Sign out of all devices
            </Button>
          </SideCard>
          <SideCard title="Theme">
            <div
              role="group"
              aria-label="Theme"
              className="grid grid-cols-2 gap-2"
            >
              {THEMES.map(({ mode: theme, label, icon: Icon }) => (
                <Button
                  key={theme}
                  variant={mode === theme ? "secondary" : "outline"}
                  aria-pressed={mode === theme}
                  onClick={() => setTheme(theme)}
                >
                  <Icon />
                  {label}
                </Button>
              ))}
            </div>
          </SideCard>
          <SideCard title="Notifications">
            <Button variant="outline" asChild>
              <Link href="/settings/notifications">
                <Bell />
                Choose what you hear about
              </Link>
            </Button>
          </SideCard>
          <PhonesCard />
        </div>
      </div>

      {dialog === "password" && <ChangePasswordDialog onClose={close} />}
      <ConfirmationDialog
        open={dialog === "sign-out"}
        onClose={close}
        title="Sign out of all devices?"
        description="You have to sign in again everywhere, here as well."
        confirmText="Sign out"
        isLoading={signOut.isPending}
        onConfirm={() => signOut.mutate(undefined, { onError: close })}
      />
    </Container>
  );
}
