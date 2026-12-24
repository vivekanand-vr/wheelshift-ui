import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { FieldInputs } from "@/components/common/FieldInputs";
import { Form } from "@/components/ui/form";
import { historyRequest } from "@/features/inspections/api";
import { INSPECTION_FIELDS } from "@/features/inspections/fields";
import {
  checkInspection,
  inspectionChanges,
  requiredParts,
  toFormValues,
} from "@/features/inspections/form";
import type {
  CarInspection,
  MotorcycleInspection,
} from "@/features/inspections/types";
import { toInspection } from "@/features/inspections/utils";
import { formatField, today, type FieldTexts } from "@/lib/fields";

const car: CarInspection = {
  id: 5,
  carId: 22,
  carVin: "MALA851CLHM123456",
  inspectionDate: "2026-12-01",
  inspectorName: "Inspector Lead",
  exteriorCondition: "Dent",
  inspectionPass: false,
  estimatedRepairCost: 9000,
  inspectionImageIds: ["a", "b"],
  inspectionImageUrls: ["/a", "/b"],
  inspectionReportFileId: "r",
  inspectionReportFileUrl: "/r",
};
const motorcycle: MotorcycleInspection = {
  id: 7,
  motorcycleId: 14,
  inspectionDate: "2026-12-02",
  overallCondition: "GOOD",
  inspectionReportFileId: "", // how the API returns a removed file
};

describe("inspection", () => {
  it("has one shape for both kinds", () => {
    expect(toInspection("car", car)).toMatchObject({
      vehicleId: 22,
      passed: false,
      repairCost: 9000,
      photos: [{ fileId: "a", url: "/a" }, { fileId: "b" }],
      report: [{ fileId: "r", url: "/r" }],
    });
    const other = toInspection("motorcycle", motorcycle);
    expect(other).toMatchObject({ vehicleId: 14, report: [], photos: [] });
    expect(other.passed).toBeUndefined();
  });

  it("starts today and needs an overall condition for a motorcycle", () => {
    const form = toFormValues("motorcycle");
    expect(form.values.inspectionDate).toBe(today());
    expect(checkInspection("motorcycle", form)).toEqual({
      "values.overallCondition": "Overall condition is required",
    });
    expect(checkInspection("car", toFormValues("car"))).toEqual({});
  });

  it("refuses future dates and links that are not web addresses", () => {
    const form = toFormValues("car");
    form.values.inspectionDate = "2999-01-01";
    form.values.reportUrl = "javascript:alert(1)";
    expect(checkInspection("car", form)).toEqual({
      "values.inspectionDate": "Inspection date cannot be in the future",
      "values.reportUrl": "Enter a link that starts with https://",
    });
  });

  it("saves only what changed, and can remove notes and files", () => {
    const initial = toFormValues("car", toInspection("car", car));
    expect(inspectionChanges("car", initial, initial)).toEqual({});
    const edited = {
      values: {
        ...initial.values,
        exteriorCondition: "",
        inspectionPass: "true",
      },
      photos: [],
      report: [],
    };
    expect(inspectionChanges("car", edited, initial)).toEqual({
      exteriorCondition: "",
      inspectionPass: true,
      inspectionImageIds: [],
      inspectionReportFileId: "",
    });
    expect(requiredParts("car", 22, edited)).toEqual({
      carId: 22,
      inspectionDate: "2026-12-01",
    });
  });

  it("shows the result by its own words", () => {
    const [field] = INSPECTION_FIELDS.car.result;
    expect(formatField(field, true)).toBe("Pass");
    expect(formatField(field, false)).toBe("Fail");
  });
});

describe("historyRequest", () => {
  const paging = { page: 0, size: 20 };

  it("uses the address of the chosen filter", () => {
    const path = (show?: string) => historyRequest({ ...paging, show }).path;
    expect(path()).toBe("");
    expect(path("FAILED")).toBe("/failed");
    expect(path("POOR")).toBe("/condition/POOR");
  });

  it("fills in the missing end of a date range", () => {
    expect(historyRequest({ ...paging, startDate: "2026-12-01" })).toEqual({
      path: "/date-range",
      params: { ...paging, startDate: "2026-12-01", endDate: today() },
    });
    expect(
      historyRequest({ ...paging, endDate: "2026-12-01" }).params
    ).toMatchObject({ startDate: "2000-01-01" });
  });
});

describe("answer buttons", () => {
  function Answers({ initial = "" }: { initial?: string }) {
    const form = useForm<{ values: FieldTexts }>({
      defaultValues: { values: { inspectionPass: initial } },
    });
    return (
      <Form {...form}>
        <FieldInputs fields={INSPECTION_FIELDS.car.result} />
      </Form>
    );
  }

  it("take a new answer back, but not a saved one", () => {
    const { unmount } = render(<Answers />);
    const pass = () => screen.getByRole("radio", { name: "Pass" });
    fireEvent.click(pass());
    expect(pass()).toBeChecked();
    fireEvent.click(pass());
    expect(pass()).not.toBeChecked();
    unmount();

    render(<Answers initial="true" />);
    fireEvent.click(pass());
    expect(pass()).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Fail" }));
    expect(pass()).not.toBeChecked();
  });
});
