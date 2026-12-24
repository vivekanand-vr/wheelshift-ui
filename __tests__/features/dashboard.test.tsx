import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { FinanceDashboard } from "@/features/dashboard/components/FinanceDashboard";
import { SalesDashboard } from "@/features/dashboard/components/SalesDashboard";

const renderAs = (permissions: string[], ui: ReactElement) =>
  render(
    <Provider
      store={configureStore({
        reducer: { auth: () => ({ user: { permissions } }) },
      })}
    >
      {ui}
    </Provider>
  );

describe("dashboards", () => {
  it("survive an answer without any values", () => {
    renderAs([], <SalesDashboard data={{}} />);
    expect(screen.getByText("No target set")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("link figures only to lists the user may open", () => {
    renderAs(
      ["inquiries:read"],
      <SalesDashboard data={{ personalStats: { activeInquiries: 4 } }} />
    );
    expect(screen.getByRole("link", { name: /active leads/i })).toHaveAttribute(
      "href",
      "/leads?assignee=me"
    );
    expect(
      screen.queryByRole("link", { name: /active reservations/i })
    ).not.toBeInTheDocument();
  });

  it("show profit per vehicle only when the API sends it", () => {
    const sold = { make: "Honda", model: "Jazz", sellingPrice: 500000 };
    const { unmount } = renderAs(
      [],
      <FinanceDashboard
        data={{ profitability: { vehicleProfitability: [sold] } }}
      />
    );
    expect(screen.getByText("₹5,00,000")).toBeInTheDocument();
    expect(screen.queryByText(/^Profit ₹/)).not.toBeInTheDocument();
    unmount();
    renderAs(
      [],
      <FinanceDashboard
        data={{
          profitability: {
            vehicleProfitability: [{ ...sold, profit: 50000, margin: 10 }],
          },
        }}
      />
    );
    expect(screen.getByText("Profit ₹50,000 (10%)")).toBeInTheDocument();
  });
});
