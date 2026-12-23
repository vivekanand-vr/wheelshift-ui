import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { useLeadScores } from "@/features/leads/api";
import { ScoreBadge } from "@/features/leads/components/ScoreBadge";

const mockPost = jest.fn();
jest.mock("@/lib/api", () => ({
  api: { post: (...args: unknown[]) => mockPost(...args) },
  unwrap: (response: { data: { data: unknown } }) => response.data.data,
  toastApiError: jest.fn(),
}));

const scores = (batch: object) => {
  mockPost.mockResolvedValue({ data: { data: batch } });
  const client = new QueryClient();
  return renderHook(() => useLeadScores([5], true), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  }).result;
};

const hot = { inquiryId: 5, score: 82, priority: "Hot" };

describe("lead scores", () => {
  it("are found by the id of the lead", async () => {
    const result = scores({ aiAvailable: true, results: [hot] });
    await waitFor(() => expect(result.current.data?.get(5)).toEqual(hot));
    render(<ScoreBadge score={hot} />);
    expect(screen.getByText("Hot 82")).toBeInTheDocument();
  });

  it("are left out while the AI service is off", async () => {
    const result = scores({ aiAvailable: false, results: [hot] });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });
});
