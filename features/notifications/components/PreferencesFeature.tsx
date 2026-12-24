"use client";

import { Fragment } from "react";
import {
  BackLink,
  Container,
  ErrorState,
  PageHeader,
} from "@/components/common";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useDevices, usePreferences, useSetPreference } from "../api";
import type { Preference } from "../types";
import { CHANNELS, EVENT_GROUPS, isEnabled } from "../utils";
import { DeliveryForm } from "./DeliveryForm";

function EventTable({ preferences }: { preferences: Preference[] }) {
  const { mutate, isPending, variables } = useSetPreference(preferences);

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th scope="col" className="px-4 py-3 text-left font-medium">
              Tell me when
            </th>
            {CHANNELS.map(({ channel, label }) => (
              <th
                key={channel}
                scope="col"
                className="w-16 px-1 py-3 font-medium sm:w-24"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EVENT_GROUPS.map(({ title, events }) => (
            <Fragment key={title}>
              <tr className="bg-muted/50 border-b">
                <th
                  colSpan={4}
                  scope="colgroup"
                  className="text-muted-foreground px-4 py-2 text-left text-xs font-medium"
                >
                  {title}
                </th>
              </tr>
              {events.map(({ type, label }) => (
                <tr key={type} className="border-b last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-left font-normal">
                    {label}
                  </th>
                  {CHANNELS.map(({ channel, label: channelLabel }) => {
                    // Shows the choice while it is saved
                    const isSaving =
                      isPending &&
                      variables.eventType === type &&
                      variables.channel === channel;
                    return (
                      <td key={channel} className="text-center">
                        <Switch
                          aria-label={`${label}: ${channelLabel}`}
                          className="align-middle"
                          checked={
                            isSaving
                              ? variables.enabled
                              : isEnabled(preferences, type, channel)
                          }
                          disabled={isPending}
                          onCheckedChange={(enabled) =>
                            mutate({ eventType: type, channel, enabled })
                          }
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function PreferencesFeature() {
  const { data, error, refetch } = usePreferences();
  const { data: devices } = useDevices();

  return (
    <Container className="mx-0 max-w-3xl space-y-4">
      <BackLink href="/profile" label="Profile" />
      <PageHeader
        title="Notification settings"
        description="What you hear about, where and when"
      />
      {error ? (
        <ErrorState
          error={error}
          noun="your settings"
          onRetry={() => refetch()}
        />
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <EventTable preferences={data} />
          {devices?.length === 0 && (
            <p className="text-muted-foreground text-sm">
              Phone notifications start once you sign in on the mobile app.
            </p>
          )}
          <DeliveryForm preferences={data} />
        </>
      )}
    </Container>
  );
}
