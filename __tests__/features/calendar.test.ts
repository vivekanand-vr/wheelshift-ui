import type { CalendarEvent } from "@/features/calendar/api";
import {
  byDay,
  daysOf,
  moveDay,
  newTimes,
  shiftEnd,
  timesOf,
  titleOfView,
  toDay,
  typeOf,
} from "@/features/calendar/utils";

const at = (text: string) => new Date(text).toISOString();
const event = (id: number, start: string, end?: string): CalendarEvent => ({
  id,
  type: "MEETING",
  startTime: at(start),
  endTime: end && at(end),
});

describe("calendar", () => {
  it("shows whole weeks from Monday", () => {
    const month = daysOf("month", "2026-12-24");
    expect(month[0]).toBe("2026-11-30");
    expect(month[month.length - 1]).toBe("2027-01-03");
    expect(month.length % 7).toBe(0);
    // A Sunday still belongs to the week before
    expect(daysOf("week", "2026-12-27")).toEqual(
      daysOf("agenda", "2026-12-21")
    );
    expect(daysOf("day", "2026-12-24")).toEqual(["2026-12-24"]);
  });

  it("moves by what it shows", () => {
    expect(moveDay("month", "2026-12-31", 1)).toBe("2027-01-31");
    expect(moveDay("month", "2027-01-31", 1)).toBe("2027-02-28");
    expect(moveDay("week", "2026-12-24", -1)).toBe("2026-12-17");
    expect(moveDay("agenda", "2026-12-24", 1)).toBe("2026-12-31");
    expect(moveDay("day", "2026-12-24", 1)).toBe("2026-12-25");
  });

  it("names what it shows", () => {
    expect(titleOfView("month", "2026-12-24")).toBe("December 2026");
    expect(titleOfView("week", "2026-12-24")).toBe("21 – 27 Dec 2026");
    expect(titleOfView("week", "2026-12-31")).toBe("28 Dec – 3 Jan 2027");
    expect(titleOfView("day", "2026-12-24")).toBe("Thursday, 24 December 2026");
  });

  it("falls back to today for a day that makes no sense", () => {
    const now = new Date("2026-12-24T12:00:00");
    expect(toDay("2026-02-03", now)).toBe("2026-02-03");
    expect(toDay("2026-02-31", now)).toBe("2026-12-24");
    expect(toDay("soon", now)).toBe("2026-12-24");
    expect(toDay(null, now)).toBe("2026-12-24");
  });

  it("puts events on the day they start here, not in UTC", () => {
    const days = byDay([
      event(1, "2026-12-24T00:10:00"),
      event(2, "2026-12-24T23:50:00", "2026-12-25T01:00:00"),
    ]);
    expect([...days.keys()]).toEqual(["2026-12-24"]);
    expect(days.get("2026-12-24")).toHaveLength(2);
  });

  it("writes times, with the day when the end is on another one", () => {
    expect(timesOf(event(1, "2026-12-24T10:00:00"))).toBe("10:00");
    expect(
      timesOf(event(1, "2026-12-24T10:00:00", "2026-12-24T11:30:00"))
    ).toBe("10:00 – 11:30");
    expect(
      timesOf(event(1, "2026-12-24T23:00:00", "2026-12-25T01:00:00"))
    ).toBe("23:00 – 25 Dec, 01:00");
  });

  it("knows its types however they are written", () => {
    expect(typeOf("Test drive")).toBe("TEST_DRIVE");
    expect(typeOf("test-drive")).toBe("TEST_DRIVE");
    expect(typeOf("SERVICE")).toBe("OTHER");
  });

  it("suggests an hour and keeps its length when the start moves", () => {
    const now = new Date("2026-12-24T14:20:00");
    expect(newTimes("2026-12-24", now)).toEqual({
      startTime: "2026-12-24T15:00",
      endTime: "2026-12-24T16:00",
    });
    expect(newTimes("2026-12-30", now)).toEqual({
      startTime: "2026-12-30T10:00",
      endTime: "2026-12-30T11:00",
    });
    expect(
      shiftEnd("2026-12-24T15:00", "2026-12-25T09:30", "2026-12-24T16:15")
    ).toBe("2026-12-25T10:45");
    expect(shiftEnd("2026-12-24T15:00", "2026-12-25T09:30", "")).toBe("");
  });
});
