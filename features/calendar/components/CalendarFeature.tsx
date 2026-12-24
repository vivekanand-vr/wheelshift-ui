"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  Container,
  ErrorState,
  LinkTabs,
  PageHeader,
} from "@/components/common";
import { FilterBar } from "@/components/data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmployeeFilter } from "@/hooks/useEmployeeFilter";
import { useListParams } from "@/hooks/useListParams";
import { PHONE, useMediaQuery } from "@/hooks/useMediaQuery";
import { useOpenRecord, useUrlParams } from "@/hooks/useUrlParams";
import { useCan } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { useEvents } from "../api";
import {
  byDay,
  daysOf,
  EVENT_TYPES,
  moveDay,
  titleOfView,
  toDay,
  typeOf,
  type View,
} from "../utils";
import {
  AgendaView,
  DayView,
  MonthView,
  WeekView,
  type CalendarViewProps,
} from "./CalendarViews";
import { EventFormDialog } from "./EventFormDialog";
import { TypeLegend } from "./EventItem";
import { EventPanel } from "./EventPanel";

const VIEWS = {
  month: MonthView,
  week: WeekView,
  day: DayView,
  agenda: AgendaView,
} satisfies Record<View, (props: CalendarViewProps) => React.ReactNode>;

export function CalendarFeature() {
  const can = useCan();
  const isPhone = useMediaQuery(PHONE);
  const { searchParams, hrefWith } = useUrlParams();
  const panel = useOpenRecord("event");
  const [addingOn, setAddingOn] = useState<string>();
  const params = useListParams(["type", "attendee"]);
  const employees = useEmployeeFilter("My appointments");

  const chosen = searchParams.get("view");
  const view: View = isPhone
    ? "agenda"
    : chosen === "week" || chosen === "day"
      ? chosen
      : "month";
  const current = toDay(searchParams.get("date"));
  const days = daysOf(view, current);
  const { data, error, refetch, isPlaceholderData } = useEvents(
    days[0],
    days[days.length - 1]
  );

  const { type } = params.filters;
  const attendee = employees.toId(params.filters.attendee);
  const events = useMemo(
    () =>
      byDay(
        (data ?? []).filter(
          (event) =>
            (!type || typeOf(event.type) === type) &&
            (!attendee ||
              event.attendees?.some(({ id }) => String(id) === attendee))
        )
      ),
    [data, type, attendee]
  );

  const mayAdd = can("events:write");
  const Current = VIEWS[view];
  const step = (direction: 1 | -1) =>
    hrefWith({ date: moveDay(view, current, direction) });

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Calendar"
        description="Test drives, viewings, deliveries and other appointments"
        actions={
          mayAdd && (
            <Button onClick={() => setAddingOn(current)}>
              <Plus />
              New appointment
            </Button>
          )
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" asChild>
            <Link href={step(-1)} aria-label="Earlier" title="Earlier">
              <ChevronLeft />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={hrefWith({ date: undefined })}>Today</Link>
          </Button>
          <Button variant="outline" size="icon" asChild>
            <Link href={step(1)} aria-label="Later" title="Later">
              <ChevronRight />
            </Link>
          </Button>
        </div>
        <h2 className="text-lg font-semibold" aria-live="polite">
          {titleOfView(view, current)}
        </h2>
        {!isPhone && (
          <div className="ml-auto">
            <LinkTabs
              label="View"
              tabs={[
                {
                  href: hrefWith({ view: undefined }),
                  label: "Month",
                  active: view === "month",
                },
                {
                  href: hrefWith({ view: "week" }),
                  label: "Week",
                  active: view === "week",
                },
                {
                  href: hrefWith({ view: "day" }),
                  label: "Day",
                  active: view === "day",
                },
              ]}
            />
          </div>
        )}
      </div>
      <FilterBar
        params={params}
        filters={[
          { key: "type", label: "Type", type: "select", options: EVENT_TYPES },
          {
            key: "attendee",
            label: "Attendee",
            type: "select",
            options: employees.options,
          },
        ]}
      />

      {error ? (
        <ErrorState
          error={error}
          noun="the calendar"
          onRetry={() => refetch()}
        />
      ) : !data ? (
        <Skeleton className="h-[32rem]" />
      ) : (
        <div className={cn("space-y-4", isPlaceholderData && "opacity-60")}>
          <Current
            days={days}
            current={current}
            eventsOf={(day) => events.get(day) ?? []}
            onOpen={panel.open}
            dayHref={(day) =>
              hrefWith({ date: day, ...(!isPhone && { view: "day" }) })
            }
            onAdd={mayAdd ? setAddingOn : undefined}
          />
          <TypeLegend />
        </div>
      )}

      {panel.id && (
        <EventPanel
          key={panel.id}
          id={panel.id}
          onOpen={panel.open}
          onClose={panel.close}
        />
      )}
      {addingOn && (
        <EventFormDialog
          day={addingOn}
          onClose={() => setAddingOn(undefined)}
        />
      )}
    </Container>
  );
}
