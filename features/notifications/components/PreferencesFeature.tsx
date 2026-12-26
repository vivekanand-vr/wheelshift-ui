"use client";

import { Fragment } from "react";
import {
  Container,
  ErrorState,
  Note,
  PageHeader,
  SectionCard,
  SplitLayout,
} from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useDevices, usePreferences, useSetPreference } from "../api";
import type { Preference } from "../types";
import { CHANNELS, EVENT_GROUPS, isEnabled } from "../utils";
import { DeliveryForm } from "./DeliveryForm";

function EventTable({ preferences }: { preferences: Preference[] }) {
  const { mutate, isPending, variables } = useSetPreference(preferences);

  return (
    <SectionCard title="Events" flush>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th
              scope="col"
              className="text-muted-foreground px-5 py-2.5 text-left text-xs font-medium"
            >
              Tell me when
            </th>
            {CHANNELS.map(({ channel, label }) => (
              <th
                key={channel}
                scope="col"
                className="text-muted-foreground w-16 px-1 py-2.5 text-xs font-medium sm:w-28"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EVENT_GROUPS.map(({ title, events }) => (
            <Fragment key={title}>
              <tr className="bg-muted/60 border-b">
                <th
                  colSpan={4}
                  scope="colgroup"
                  className="px-5 py-2 text-left text-xs font-semibold"
                >
                  {title}
                </th>
              </tr>
              {events.map(({ type, label }) => (
                <tr
                  key={type}
                  className="hover:bg-accent border-b transition-colors last:border-b-0"
                >
                  <th scope="row" className="px-5 py-3 text-left font-normal">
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
    </SectionCard>
  );
}

export function PreferencesFeature() {
  const { data, error, refetch } = usePreferences();
  const { data: devices } = useDevices();

  return (
    <Container>
      <PageHeader
        back={{ href: "/profile", label: "Profile" }}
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
        <SplitLayout
          aside={
            <>
              <DeliveryForm preferences={data} />
              {devices?.length === 0 && (
                <Note>
                  Phone notifications start once you sign in on the mobile app.
                </Note>
              )}
            </>
          }
        >
          <EventTable preferences={data} />
        </SplitLayout>
      )}
    </Container>
  );
}
