import {
  checkField,
  formatField,
  toRequest,
  toTexts,
  type FieldDef,
} from "@/lib/fields";

const vin: FieldDef = {
  name: "vin",
  label: "VIN",
  type: "text",
  required: true,
  length: 17,
};
const plate: FieldDef = {
  name: "plate",
  label: "Plate",
  type: "text",
  permanent: true,
};
const color: FieldDef = { name: "color", label: "Colour", type: "text" };
const price: FieldDef = {
  name: "price",
  label: "Price",
  type: "money",
  positive: true,
};
const abs: FieldDef = { name: "abs", label: "ABS", type: "boolean" };
const fields = [vin, plate, color, price, abs];

describe("fields", () => {
  it("holds points in time in the zone of the user", () => {
    const start: FieldDef = { name: "start", label: "Start", type: "datetime" };
    const saved = new Date("2026-12-24T10:30:00").toISOString();
    const texts = toTexts([start], { start: saved });
    expect(texts).toEqual({ start: "2026-12-24T10:30" });
    expect(toRequest([start], texts, texts)).toEqual({});
    expect(toRequest([start], texts)).toEqual({ start: saved });
  });

  it("checks required, length and numbers", () => {
    expect(checkField(vin, " ")).toBe("VIN is required");
    expect(checkField(vin, "ABC")).toMatch(/exactly 17/);
    expect(checkField(price, "12a")).toMatch(/must be a number/);
    expect(checkField(price, "0")).toMatch(/more than 0/);
    expect(checkField(price, "10.50")).toBeUndefined();
    expect(checkField({ ...price, type: "integer" }, "1.5")).toMatch(/whole/);
  });

  it("refuses to clear what the API cannot clear", () => {
    expect(checkField(price, "", "100")).toMatch(/not removed/);
    expect(checkField(plate, "", "KA01")).toMatch(/not removed/);
    expect(checkField(color, "", "Red")).toBeUndefined();
    expect(checkField(price, "", "")).toBeUndefined();
  });

  it("sends typed values, and only changes for a saved record", () => {
    const saved = toTexts(fields, {
      vin: "V",
      color: "Red",
      price: 5,
      abs: true,
    });
    expect(
      toRequest(fields, { ...saved, color: "", price: "7" }, saved)
    ).toEqual({ color: "", price: 7 });
    expect(toRequest(fields, { ...saved, abs: "false" })).toEqual({
      vin: "V",
      color: "Red",
      price: 5,
      abs: false,
    });
  });

  it("can send the full record", () => {
    const saved = toTexts(fields, { vin: "V", price: 5 });
    expect(toRequest(fields, saved, saved, { all: true })).toEqual({
      vin: "V",
      price: 5,
    });
  });

  it("shows values as people read them", () => {
    expect(formatField({ ...color, type: "year" }, 2022)).toBe("2022");
    expect(formatField({ ...color, type: "integer", unit: "km" }, 19000)).toBe(
      "19,000 km"
    );
    expect(formatField(abs, false)).toBe("No");
    expect(formatField(price, undefined)).toBe("—");
  });
});
