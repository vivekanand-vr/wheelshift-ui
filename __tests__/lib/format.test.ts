import {
  EMPTY,
  enumLabel,
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
  getInitials,
} from "@/lib/format";

describe("format", () => {
  it("groups rupees the Indian way and shows paise only when present", () => {
    expect(formatMoney(519000)).toBe("₹5,19,000");
    expect(formatMoney(1234.5)).toBe("₹1,234.5");
    expect(formatNumber(28800)).toBe("28,800");
  });

  it("shows zero, but a dash for a missing value", () => {
    expect(formatMoney(0)).toBe("₹0");
    expect(formatPercent(0)).toBe("0%");
    expect(formatMoney(undefined)).toBe(EMPTY);
    expect(formatDate(undefined)).toBe(EMPTY);
  });

  it("does not shift calendar dates", () => {
    expect(formatDate("2026-12-04")).toBe("4 Dec 2026");
  });

  it("labels enum values", () => {
    expect(enumLabel("STORE_MANAGER")).toBe("Store manager");
    expect(enumLabel("TODO")).toBe("To do");
    expect(enumLabel("CNG")).toBe("CNG");
    expect(getInitials("Asha Rao")).toBe("AR");
  });
});
