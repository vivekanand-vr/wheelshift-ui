import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { configureStore } from "@reduxjs/toolkit";
import type { AxiosResponse } from "axios";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { toast } from "sonner";
import { useLiveNotifications } from "@/features/notifications";
import { api } from "@/lib/api";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("sonner", () => ({ toast: jest.fn() }));

class FakeSource {
  static all: FakeSource[] = [];
  closed = false;
  onerror?: () => void;
  private listeners: Record<string, (event: { data: string }) => void> = {};
  constructor(public url: string) {
    FakeSource.all.push(this);
  }
  addEventListener(name: string, listener: (event: { data: string }) => void) {
    this.listeners[name] = listener;
  }
  emit(name: string, data: unknown = {}) {
    this.listeners[name]({ data: JSON.stringify(data) });
  }
  close() {
    this.closed = true;
  }
}

const envelope = (data: unknown) =>
  ({ data: { success: true, message: "ok", data } }) as AxiosResponse;

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider
    store={configureStore({
      reducer: { auth: () => ({ user: { permissions: ["tasks:read"] } }) },
    })}
  >
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  </Provider>
);

const flush = (ms = 0) => act(() => jest.advanceTimersByTimeAsync(ms));

describe("live notifications", () => {
  let tickets = 0;

  beforeEach(() => {
    jest.useFakeTimers();
    tickets = 0;
    FakeSource.all = [];
    Object.assign(globalThis, { EventSource: FakeSource });
    jest
      .spyOn(api, "post")
      .mockImplementation(async () => envelope({ ticket: `t${++tickets}` }));
    jest.spyOn(api, "put").mockResolvedValue(envelope(null));
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("show a message that opens the record and marks it as read", async () => {
    renderHook(() => useLiveNotifications(), { wrapper });
    await flush();
    act(() =>
      FakeSource.all[0].emit("notification", {
        jobId: 9,
        entityType: "TASK",
        entityId: 5,
        title: "New task",
        message: "Wash the car",
      })
    );
    const [title, options] = jest.mocked(toast).mock.calls[0];
    expect(title).toBe("New task");
    const { label, onClick } = options!.action as {
      label: string;
      onClick: () => void;
    };
    expect(label).toBe("Open");
    act(() => onClick());
    await flush();
    expect(push).toHaveBeenCalledWith("/tasks?task=5");
    expect(api.put).toHaveBeenCalledWith("/notifications/9/read");
  });

  it("do not offer a record the user may not open", async () => {
    renderHook(() => useLiveNotifications(), { wrapper });
    await flush();
    act(() =>
      FakeSource.all[0].emit("notification", {
        jobId: 9,
        entityType: "Sale",
        entityId: 5,
        title: "Sold",
      })
    );
    expect(jest.mocked(toast).mock.calls[0][1]!.action).toBeUndefined();
  });

  it("connect again with a new ticket, and stop when unmounted", async () => {
    const { unmount } = renderHook(() => useLiveNotifications(), { wrapper });
    await flush();
    act(() => FakeSource.all[0].onerror!());
    expect(FakeSource.all[0].closed).toBe(true);
    await flush(1_900);
    expect(FakeSource.all).toHaveLength(1);
    await flush(200);
    expect(FakeSource.all.map(({ url }) => url.split("ticket=")[1])).toEqual([
      "t1",
      "t2",
    ]);
    act(() => FakeSource.all[1].onerror!());
    unmount();
    await flush(60_000);
    expect(FakeSource.all).toHaveLength(2);
  });
});
