import { render, screen } from "@testing-library/react";
import type { Transaction } from "@/features/transactions/api";
import { Amount } from "@/features/transactions/components/Amount";
import {
  isLocked,
  quickPeriods,
  signedAmount,
  summaryPeriod,
  TRANSACTION_FIELDS,
  webLink,
} from "@/features/transactions/utils";
import { checkFields, today } from "@/lib/fields";

describe("transactions", () => {
  it("shows which way the money went, except for fees", () => {
    expect(signedAmount("SALE", 900_000)).toBe("+₹9,00,000");
    expect(signedAmount("DEPOSIT", 5_000)).toBe("+₹5,000");
    expect(signedAmount("REPAIR", 8_500)).toBe("−₹8,500");
    expect(signedAmount("REFUND", 100)).toBe("−₹100");
    expect(signedAmount("FEE", 100)).toBe("₹100");
    expect(signedAmount("SALE", 0)).toBe("₹0");
    render(<Amount type="SALE" amount={10} />);
    expect(screen.getByText("+₹10")).toHaveClass("text-green-700");
  });

  it("offers every type but Sale, which only sales create", () => {
    const { options } = TRANSACTION_FIELDS[0];
    expect(options).toEqual(["PURCHASE", "REPAIR", "FEE", "DEPOSIT", "REFUND"]);
    expect(isLocked({ transactionType: "SALE" } as Transaction)).toBe(true);
    expect(isLocked({ transactionType: "FEE" } as Transaction)).toBe(false);
  });

  it("checks what the API does not, such as a future date on edit", () => {
    const saved = {
      transactionType: "REPAIR",
      amount: "10",
      transactionDate: "2026-01-01",
      paymentMethod: "CASH",
      vendorName: "Garage",
      description: "",
    };
    const edited = {
      ...saved,
      amount: "0",
      transactionDate: "2999-01-01",
      paymentMethod: "",
      vendorName: "",
    };
    expect(checkFields(TRANSACTION_FIELDS, edited, saved)).toEqual({
      "values.amount": "Amount must be more than 0",
      "values.transactionDate": "Date cannot be in the future",
      "values.paymentMethod": "Payment method can be changed but not removed",
    });
  });

  it("knows the usual periods, also at the turn of the year", () => {
    const periods = Object.fromEntries(
      quickPeriods(new Date(2027, 0, 15)).map(({ label, period }) => [
        label,
        period,
      ])
    );
    expect(periods).toEqual({
      "All time": {},
      "This month": { startDate: "2027-01-01", endDate: "2027-01-15" },
      "Last month": { startDate: "2026-12-01", endDate: "2026-12-31" },
      "This year": { startDate: "2027-01-01", endDate: "2027-01-15" },
    });
  });

  it("sums the same period as the list shows", () => {
    expect(summaryPeriod({})).toEqual({
      startDate: "2000-01-01",
      endDate: today(),
    });
    expect(summaryPeriod({ startDate: "2026-12-01" }).startDate).toBe(
      "2026-12-01"
    );
  });

  it("opens web links only", () => {
    expect(webLink("https://example.com/r.pdf")).toBeDefined();
    expect(webLink("javascript:alert(1)")).toBeUndefined();
    expect(webLink()).toBeUndefined();
  });
});
