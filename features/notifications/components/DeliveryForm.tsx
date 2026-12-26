"use client";

import { useId, useState } from "react";
import { SectionCard } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSaveDelivery } from "../api";
import type { Preference } from "../types";
import { deliveryOf } from "../utils";

/** The daily summary leaves the server at 9:00 UTC */
const digestTime = () =>
  new Date(Date.UTC(2026, 0, 1, 9)).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

const timeZones = (saved: string) => [
  ...new Set([saved, ...Intl.supportedValuesOf("timeZone")]),
];

/** How notifications come: at once or daily, and when not */
export function DeliveryForm({ preferences }: { preferences: Preference[] }) {
  const id = useId();
  const [saved, setSaved] = useState(() => deliveryOf(preferences));
  const [delivery, setDelivery] = useState(saved);
  const { mutate, isPending } = useSaveDelivery(preferences);
  const { frequency, quietHoursStart, quietHoursEnd, timeZone } = delivery;

  const change = (changes: Partial<typeof delivery>) =>
    setDelivery((current) => ({ ...current, ...changes }));
  const isQuiet = quietHoursStart !== undefined;
  const isComplete = !isQuiet || (!!quietHoursStart && !!quietHoursEnd);
  const isChanged = JSON.stringify(delivery) !== JSON.stringify(saved);

  return (
    <SectionCard title="When they come">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          mutate(delivery, { onSuccess: () => setSaved(delivery) });
        }}
      >
        <div className="space-y-2">
          <Label htmlFor={`${id}-frequency`}>How often</Label>
          <Select
            value={frequency}
            onValueChange={(value) =>
              change({ frequency: value as typeof frequency })
            }
          >
            <SelectTrigger id={`${id}-frequency`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IMMEDIATE">At once</SelectItem>
              <SelectItem value="DIGEST">
                Once a day, at {digestTime()}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Switch
            id={`${id}-quiet`}
            checked={isQuiet}
            onCheckedChange={(on) =>
              change(
                on
                  ? { quietHoursStart: "22:00", quietHoursEnd: "07:00" }
                  : { quietHoursStart: undefined, quietHoursEnd: undefined }
              )
            }
          />
          <div>
            <Label htmlFor={`${id}-quiet`}>Quiet hours</Label>
            <p className="text-muted-foreground text-sm">
              Whatever comes in this time waits until it is over
            </p>
          </div>
        </div>

        {isQuiet && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`${id}-from`}>From</Label>
              <Input
                id={`${id}-from`}
                type="time"
                required
                value={quietHoursStart}
                onChange={(event) =>
                  change({ quietHoursStart: event.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-to`}>To</Label>
              <Input
                id={`${id}-to`}
                type="time"
                required
                value={quietHoursEnd}
                onChange={(event) =>
                  change({ quietHoursEnd: event.target.value })
                }
              />
            </div>
            <div className="col-span-2 min-w-0 space-y-2">
              <Label htmlFor={`${id}-zone`}>Time zone</Label>
              <Select
                value={timeZone}
                onValueChange={(value) => change({ timeZone: value })}
              >
                <SelectTrigger id={`${id}-zone`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeZones(saved.timeZone).map((zone) => (
                    <SelectItem key={zone} value={zone}>
                      {zone.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <Button type="submit" disabled={!isChanged || !isComplete || isPending}>
          {isPending ? "Saving…" : "Save"}
        </Button>
      </form>
    </SectionCard>
  );
}
