import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { clientsRequest } from "@/features/clients/api";
import { CLIENT_FIELDS } from "@/features/clients/fields";
import { ResponseCard } from "@/features/leads/components/ResponseCard";
import type { Lead } from "@/features/leads/types";
import {
  FOLLOW_UPS,
  isLate,
  LEAD_TYPES,
  leadFields,
  leadParties,
  scoreTone,
} from "@/features/leads/utils";
import { summaryKind, summaryName } from "@/features/vehicles/utils";
import { checkFields, today } from "@/lib/fields";

const mockUpdate = jest.fn().mockResolvedValue(undefined);
const mockSetStatus = jest.fn();
jest.mock("@/features/leads/api", () => ({
  useUpdateLead: () => ({ mutateAsync: mockUpdate, isPending: false }),
  useSetLeadStatus: () => ({ mutate: mockSetStatus, isPending: false }),
}));

const lead: Lead = {
  id: 5,
  clientId: 29,
  carId: 22,
  status: "OPEN",
  allowedActions: ["EDIT", "ASSIGN", "CHANGE_STATUS:IN_PROGRESS"],
};

describe("client", () => {
  it("asks the API for a search or a status, never both", () => {
    const paging = { page: 0, size: 20 };
    expect(clientsRequest(paging).path).toBe("/clients");
    expect(clientsRequest({ ...paging, status: "INACTIVE" })).toEqual({
      path: "/clients/status/INACTIVE",
      params: paging,
    });
    expect(
      clientsRequest({ ...paging, searchTerm: "asha", status: "ACTIVE" })
    ).toEqual({
      path: "/clients/search",
      params: { ...paging, searchTerm: "asha" },
    });
  });

  it("needs a name and a valid email address", () => {
    expect(checkFields(CLIENT_FIELDS, { name: "", email: "asha@" })).toEqual({
      "values.name": "Name is required",
      "values.email": "Email must be a valid address",
    });
    expect(
      checkFields(CLIENT_FIELDS, { name: "Asha", email: "asha@example.com" })
    ).toEqual({});
  });
});

describe("lead", () => {
  it("is late once the day of the next contact has passed", () => {
    expect(isLate(lead)).toBe(false);
    expect(isLate({ ...lead, followUpDate: today() })).toBe(false);
    const past = { ...lead, followUpDate: "2020-01-01" };
    expect(isLate(past)).toBe(true);
    expect(isLate({ ...past, status: "CLOSED" })).toBe(false);
  });

  it("keeps a type from before the current list as a choice", () => {
    expect(leadFields()[0].options).toEqual(LEAD_TYPES);
    expect(
      leadFields({ ...lead, inquiryType: "PURCHASE_INQUIRY" })[0].options
    ).toContain("PURCHASE_INQUIRY");
  });

  it("names its client and exactly one vehicle in updates", () => {
    expect(leadParties(lead)).toEqual({ clientId: 29, carId: 22 });
    expect(
      leadParties({ ...lead, carId: undefined, motorcycleId: 14 })
    ).toEqual({ clientId: 29, motorcycleId: 14 });
  });

  it("filters follow-ups up to today or the coming Sunday", () => {
    expect(FOLLOW_UPS.TODAY.by()).toBe(today());
    const sunday = new Date(`${FOLLOW_UPS.WEEK.by()}T00:00:00`);
    expect(sunday.getDay()).toBe(0);
    expect(FOLLOW_UPS.WEEK.by() >= today()).toBe(true);
  });

  it("shows hot and warm scores in their colours", () => {
    expect(scoreTone({ inquiryId: 1, priority: "Hot" })).toBe("danger");
    expect(scoreTone({ inquiryId: 1, priority: "Warm" })).toBe("warning");
    expect(scoreTone({ inquiryId: 1, priority: "Cold" })).toBe("neutral");
  });
});

describe("vehicle summary", () => {
  it("falls back to the VIN when the model is unknown", () => {
    expect(summaryName({ year: 2021, make: "Hyundai", model: "Santro" })).toBe(
      "2021 Hyundai Santro"
    );
    expect(summaryName({ vinNumber: "MALA851" })).toBe("MALA851");
    expect(summaryKind({ type: "MOTORCYCLE" })).toBe("motorcycle");
  });
});

describe("ResponseCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it("asks to start working before a response can be written", () => {
    render(<ResponseCard lead={lead} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start working" }));
    expect(mockSetStatus).toHaveBeenCalledWith("IN_PROGRESS");
  });

  it("warns before it saves the response and marks the lead", async () => {
    render(<ResponseCard lead={{ ...lead, status: "IN_PROGRESS" }} />);
    const mark = screen.getByRole("button", { name: "Mark responded" });
    expect(mark).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: " Come by on Monday " },
    });
    fireEvent.click(mark);
    expect(mockUpdate).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("no longer be able to convert");
    fireEvent.click(screen.getByRole("button", { name: "Mark responded" }));
    await waitFor(() =>
      expect(mockUpdate).toHaveBeenCalledWith({
        response: "Come by on Monday",
        status: "RESPONDED",
      })
    );
  });

  it("is only text for those who may not edit", () => {
    render(
      <ResponseCard
        lead={{
          ...lead,
          status: "RESPONDED",
          response: "Hi",
          allowedActions: [],
        }}
      />
    );
    expect(screen.getByText("Hi")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
