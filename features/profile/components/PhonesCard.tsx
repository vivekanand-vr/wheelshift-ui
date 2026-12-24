"use client";

import { useState } from "react";
import { Smartphone } from "lucide-react";
import { ConfirmationDialog, SideCard } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  useDevices,
  useRemoveDevice,
  type Device,
} from "@/features/notifications";
import { enumLabel, formatDate } from "@/lib/format";

const PLATFORMS: Record<string, string> = { IOS: "iPhone", ANDROID: "Android" };
const nameOf = ({ deviceName, platform }: Device) =>
  deviceName || PLATFORMS[platform ?? ""] || enumLabel(platform);

/** Phones that get notifications */
export function PhonesCard() {
  const { data: devices, error } = useDevices();
  const remove = useRemoveDevice();
  const [removing, setRemoving] = useState<Device>();

  return (
    <SideCard title="Phones">
      {devices && devices.length > 0 ? (
        <ul className="divide-y">
          {devices.map((device) => (
            <li key={device.id} className="flex items-center gap-3 py-2">
              <Smartphone className="text-muted-foreground h-5 w-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{nameOf(device)}</p>
                <p className="text-muted-foreground text-xs">
                  Since {formatDate(device.registeredAt)}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRemoving(device)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-sm">
          {error
            ? "Could not load your phones."
            : devices
              ? "No phone gets notifications. Sign in on the mobile app to add one."
              : "Loading…"}
        </p>
      )}
      <ConfirmationDialog
        open={!!removing}
        onClose={() => setRemoving(undefined)}
        title={`Remove ${removing ? nameOf(removing) : "this phone"}?`}
        description="It gets no more notifications until you sign in there again."
        confirmText="Remove phone"
        isLoading={remove.isPending}
        onConfirm={async () => {
          if (!removing) return;
          // On failure the reason is in the toast
          await remove.mutateAsync(removing.id).catch(() => undefined);
          setRemoving(undefined);
        }}
      />
    </SideCard>
  );
}
