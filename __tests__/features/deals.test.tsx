import { render, screen } from "@testing-library/react";
import type { Reservation } from "@/features/reservations/api";
import { ReservationProgress } from "@/features/reservations/components/ReservationProgress";
import {
  endOfDay,
  laterDay,
  RESERVATION_FIELDS,
  timeLeft,
  toView,
} from "@/features/reservations/utils";
import { salesRequest } from "@/features/sales/api";
import { SaleSummary } from "@/features/sales/components/SaleSummary";
import {
  periodOf,
  saleFields,
  saleMoment,
  sumsOf,
} from "@/features/sales/utils";
import { summaryOption, vehicleIdOf } from "@/features/vehicles/utils";
import { checkFields, dayOf, today } from "@/lib/fields";

const now = new Date("2026-12-23T10:00:00Z");
const after = (hours: number) =>
  new Date(now.getTime() + hours * 3_600_000).toISOString();

describe("reservation", () => {
  it("counts down in days, then hours, with a warning colour", () => {
    expect(timeLeft(after(24 * 7), now)).toEqual({
      text: "7 days",
      tone: "neutral",
    });
    expect(timeLeft(after(71), now)).toEqual({
      text: "2 days",
      tone: "warning",
    });
    expect(timeLeft(after(1), now)).toEqual({ text: "1 hour", tone: "danger" });
    expect(timeLeft(after(0.5), now).text).toBe("Less than an hour");
    expect(timeLeft(after(-1), now).text).toBe("Expired");
  });

  it("holds until the end of the chosen day", () => {
    const end = endOfDay("2026-12-30");
    expect(dayOf(end)).toBe("2026-12-30");
    expect(new Date(end).getHours()).toBe(23);
    expect(laterDay(end, 3)).toBe("2027-01-02");
  });

  it("cannot end in the past, unless that day was already saved", () => {
    const values = { depositAmount: "", expiryDate: "2020-01-01", notes: "" };
    expect(checkFields(RESERVATION_FIELDS.edit, values)).toEqual({
      "values.expiryDate": "Hold until cannot be in the past",
    });
    expect(checkFields(RESERVATION_FIELDS.edit, values, values)).toEqual({});
  });

  it("needs a deposit only when it comes from a lead", () => {
    const values = {
      depositAmount: "0",
      expiryDate: today(),
      depositPaid: "false",
      notes: "",
    };
    expect(checkFields(RESERVATION_FIELDS.create, values)).toEqual({});
    expect(checkFields(RESERVATION_FIELDS.convert, values)).toEqual({
      "values.depositAmount": "Deposit must be more than 0",
    });
  });

  it("falls back to the active tab", () => {
    expect(toView("expiring")).toBe("expiring");
    expect(toView("nonsense")).toBe("active");
    expect(toView()).toBe("active");
  });

  it("shows how far it has come", () => {
    const reservation = { depositPaid: true, status: "CONFIRMED" };
    render(<ReservationProgress reservation={reservation as Reservation} />);
    const steps = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(steps[1]).toContain("Deposit paid, done");
    expect(steps[2]).toContain("Sold, not yet");
  });
});

describe("sale", () => {
  it("works out the difference and the commission", () => {
    expect(sumsOf(900_000, 2.5, 935_000)).toEqual({
      difference: -35_000,
      differencePercent: -3.7,
      commission: 22_500,
      isBelowMinimum: false,
    });
    expect(sumsOf(100, undefined)).toEqual({
      difference: undefined,
      differencePercent: undefined,
      commission: undefined,
      isBelowMinimum: false,
    });
    expect(sumsOf(100, 0, 100, 101)).toMatchObject({
      commission: 0,
      isBelowMinimum: true,
    });
  });

  it("warns below the minimum price", () => {
    render(<SaleSummary price={150_000} rate={5} minimum={170_000} />);
    expect(screen.getByText(/below the minimum price/)).toHaveTextContent(
      "₹1,70,000"
    );
  });

  it("is never in the future", () => {
    expect(new Date(saleMoment(today())).getTime()).toBeLessThan(Date.now());
    expect(dayOf(saleMoment("2026-01-31"))).toBe("2026-01-31");
    const values = {
      saleDate: "2999-01-01",
      salePrice: "0",
      commissionRate: "101",
      paymentMethod: "",
    };
    expect(Object.keys(checkFields(saleFields(true), values))).toEqual([
      "values.saleDate",
      "values.salePrice",
      "values.commissionRate",
    ]);
  });

  it("asks the API for a seller or a complete period", () => {
    const paging = { page: 0, size: 20 };
    expect(salesRequest({ ...paging, employeeId: "2" })).toEqual({
      path: "/sales/employee/2",
      params: paging,
    });
    expect(salesRequest({ ...paging, startDate: "2026-12-01" })).toEqual({
      path: "/sales/date-range",
      params: { ...paging, startDate: "2026-12-01", endDate: today() },
    });
    expect(salesRequest(paging).path).toBe("/sales");
    expect(periodOf()).toBeUndefined();
  });

  it("names a car or a motorcycle, never both", () => {
    const bike = summaryOption({ type: "MOTORCYCLE", id: 14 });
    expect(bike && vehicleIdOf(bike)).toEqual({ motorcycleId: 14 });
    expect(summaryOption({ type: "CAR" })).toBeUndefined();
  });
});
