import type { Preference } from "@/features/notifications/types";
import {
  deliveryOf,
  deliveryRequests,
  groupByDay,
  isEnabled,
  recordPath,
  retryDelay,
  titleOf,
} from "@/features/notifications/utils";

const row = (changes: Partial<Preference>): Preference => ({
  id: 1,
  eventType: "ALL",
  channel: "IN_APP",
  enabled: true,
  ...changes,
});

describe("notifications", () => {
  it("open the record they are about", () => {
    expect(recordPath("TASK", 5)).toBe("/tasks?task=5");
    expect(recordPath("Task", 5)).toBe("/tasks?task=5");
    expect(recordPath("Inquiry", 5)).toBe("/leads/5");
    expect(recordPath("MotorcycleInspection", 5)).toBe(
      "/inspections/motorcycles/5"
    );
    expect(recordPath("STORAGE_LOCATION", 5)).toBe("/locations/5");
    expect(recordPath("EVENT", 5)).toBe("/calendar?event=5");
    expect(recordPath("Unknown", 5)).toBeUndefined();
    expect(recordPath("TASK")).toBeUndefined();
    expect(recordPath("TASK", null)).toBeUndefined();
  });

  it("have a readable title", () => {
    expect(titleOf({ title: "Task Assigned" })).toBe("Task Assigned");
    expect(
      titleOf({ title: "DATA_SCOPE_CHANGED", eventType: "DATA_SCOPE_CHANGED" })
    ).toBe("Data scope changed");
  });

  it("are grouped by day, in the order they come", () => {
    const now = new Date().toISOString();
    const groups = groupByDay([
      { id: 3, createdAt: now },
      { id: 2, createdAt: now },
      { id: 1, createdAt: "2025-03-04T12:00:00Z" },
    ]);
    expect(groups.map(({ label }) => label)).toEqual(["Today", "4 Mar 2025"]);
    expect(groups[0].items.map(({ id }) => id)).toEqual([3, 2]);
  });

  it("wait longer after each failure to connect, up to a minute", () => {
    expect([0, 1, 2, 10].map(retryDelay)).toEqual([2000, 4000, 8000, 60000]);
  });
});

describe("notification preferences", () => {
  it("the row of an event wins over the one for all, then the default", () => {
    const rows = [
      row({ enabled: false }),
      row({ eventType: "TASK_ASSIGNED", enabled: true }),
    ];
    expect(isEnabled(rows, "TASK_ASSIGNED", "IN_APP")).toBe(true);
    expect(isEnabled(rows, "TASK_OVERDUE", "IN_APP")).toBe(false);
    expect(isEnabled([], "TASK_OVERDUE", "IN_APP")).toBe(true);
    expect(isEnabled([], "TASK_OVERDUE", "EMAIL")).toBe(false);
    expect(isEnabled([], "TASK_OVERDUE", "PUSH")).toBe(true);
  });

  it("read the delivery from the row for all events", () => {
    expect(
      deliveryOf([
        row({ eventType: "TASK_ASSIGNED", frequency: "IMMEDIATE" }),
        row({
          frequency: "DIGEST",
          quietHoursStart: "22:00:00",
          quietHoursEnd: "07:30:00",
          timeZone: "Asia/Kolkata",
        }),
      ])
    ).toEqual({
      frequency: "DIGEST",
      quietHoursStart: "22:00",
      quietHoursEnd: "07:30",
      timeZone: "Asia/Kolkata",
    });
    expect(deliveryOf([])).toMatchObject({ frequency: "IMMEDIATE" });
  });

  it("save a new delivery in every row and keep what is on or off", () => {
    const delivery = {
      frequency: "DIGEST" as const,
      quietHoursStart: "22:00",
      quietHoursEnd: "07:00",
      timeZone: "UTC",
    };
    const requests = deliveryRequests(
      [
        row({ enabled: false, severityThreshold: "WARN" }),
        row({ eventType: "TASK_ASSIGNED", channel: "EMAIL", enabled: true }),
      ],
      delivery
    );
    expect(
      requests.map(({ eventType, channel, enabled, severityThreshold }) => [
        eventType,
        channel,
        enabled,
        severityThreshold,
      ])
    ).toEqual([
      ["ALL", "IN_APP", false, "WARN"],
      ["ALL", "EMAIL", false, "INFO"],
      ["ALL", "PUSH", true, "INFO"],
      ["TASK_ASSIGNED", "EMAIL", true, "INFO"],
    ]);
    requests.forEach((request) => expect(request).toMatchObject(delivery));
  });
});
