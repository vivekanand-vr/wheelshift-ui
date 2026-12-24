import { fireEvent, render, screen } from "@testing-library/react";
import { ActionBar, StatusBadge } from "@/components/common";
import { checkFile } from "@/components/common/FileUpload";
import { carSearches } from "@/components/pickers";

describe("ActionBar", () => {
  it("offers only what the API allows and the page handles", () => {
    const onEdit = jest.fn();
    render(
      <ActionBar
        allowedActions={["DELETE", "EDIT", "MOVE", "CHANGE_STATUS:SOLD"]}
        handlers={{ EDIT: onEdit, DELETE: jest.fn(), CANCEL: jest.fn() }}
      />
    );
    const names = screen.getAllByRole("button").map((b) => b.textContent);
    expect(names).toEqual(["Edit", "Delete"]); // destructive last
    fireEvent.click(screen.getByText("Edit"));
    expect(onEdit).toHaveBeenCalled();
  });
});

describe("StatusBadge", () => {
  it("always has a text label", () => {
    render(<StatusBadge status="TRANSFER_PENDING" />);
    expect(screen.getByText("Transfer pending")).toBeInTheDocument();
  });
});

describe("checkFile", () => {
  const types = [
    { type: "IMAGE", allowedExtensions: ["png"], maxSizeBytes: 1024 * 1024 },
  ];
  it("accepts allowed files and explains the others", () => {
    expect(checkFile({ name: "car.PNG", size: 10 }, types)).toBeUndefined();
    expect(checkFile({ name: "car.exe", size: 10 }, types)).toMatch(/type/);
    expect(checkFile({ name: "car.png", size: 2e6 }, types)).toMatch(/1 MB/);
  });
});

describe("carSearches", () => {
  it("looks for one word as make, model or VIN, two as make and model", () => {
    expect(carSearches("")).toEqual([{}]);
    expect(carSearches("santro")).toHaveLength(3);
    expect(carSearches("Hyundai Santro")).toContainEqual({
      brand: "Hyundai",
      model: "Santro",
    });
  });
});
