import { act, fireEvent, render, screen } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { useListParams } from "@/hooks/useListParams";

let search = "";
const replace = jest.fn((url: string) => {
  search = url.split("?")[1] ?? "";
});
jest.mock("next/navigation", () => ({
  usePathname: () => "/cars",
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(search),
}));

interface Row {
  id: number;
  name: string;
}
const columns: Column<Row>[] = [
  { key: "name", header: "Name", sortField: "name", cell: (row) => row.name },
];
const page = (content: Row[], totalElements = content.length) => ({
  content,
  pageNumber: 0,
  pageSize: 20,
  totalElements,
  totalPages: Math.ceil(totalElements / 20),
  first: true,
  last: totalElements <= 20,
});

function List({
  data,
  error = null,
}: {
  data?: ReturnType<typeof page>;
  error?: unknown;
}) {
  const params = useListParams(["search", "status"]);
  return (
    <>
      <FilterBar
        params={params}
        filters={[{ key: "search", label: "Search", type: "search" }]}
      />
      <DataTable
        columns={columns}
        query={{ data, error, isPending: !data, refetch: jest.fn() }}
        params={params}
        rowKey={(row) => row.id}
        noun="cars"
      />
      <output>{JSON.stringify(params.query)}</output>
    </>
  );
}

const urlParams = () =>
  Object.fromEntries(
    new URLSearchParams(replace.mock.lastCall![0].split("?")[1])
  );

beforeEach(() => {
  search = "";
  replace.mockClear();
});

describe("list screens", () => {
  it("turns the URL into request parameters, with pages from 0", () => {
    search = "page=3&status=SOLD&sort=name,desc&other=x";
    render(<List data={page([{ id: 1, name: "Santro" }])} />);
    expect(JSON.parse(screen.getByRole("status").textContent!)).toEqual({
      status: "SOLD",
      page: 2,
      size: 20,
      sort: "name,desc",
    });
  });

  it("sorts ascending, then descending, then not at all", () => {
    const list = () => <List data={page([{ id: 1, name: "Santro" }])} />;
    search = "page=2";
    const { rerender } = render(list());
    const sort = () => {
      fireEvent.click(screen.getByRole("button", { name: "Name" }));
      rerender(list());
    };
    sort();
    expect(urlParams()).toEqual({ sort: "name,asc" }); // back to page 1
    sort();
    expect(urlParams()).toEqual({ sort: "name,desc" });
    sort();
    expect(replace).toHaveBeenLastCalledWith("/cars", { scroll: false });
  });

  it("pages forward", () => {
    render(<List data={page([{ id: 1, name: "Santro" }], 45)} />);
    expect(screen.getByText(/Showing 1 to 20 of 45/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(urlParams()).toEqual({ page: "2" });
  });

  it("applies typed text after a pause", () => {
    jest.useFakeTimers();
    render(<List data={page([{ id: 1, name: "Santro" }])} />);
    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "san" },
    });
    expect(replace).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(500));
    expect(urlParams()).toEqual({ search: "san" });
    jest.useRealTimers();
  });

  it("tells an empty list from filters that match nothing", () => {
    const { unmount } = render(<List data={page([])} />);
    expect(screen.getByText("No cars yet")).toBeInTheDocument();
    unmount();
    search = "status=SOLD";
    render(<List data={page([])} />);
    expect(screen.getByText("No cars match these filters")).toBeInTheDocument();
  });

  it("shows no access and other errors in place", () => {
    const failed = (status: number) =>
      new AxiosError("failed", undefined, undefined, undefined, {
        status,
        data: { detail: "Out of order" },
        headers: new AxiosHeaders({ "x-request-id": "req-1" }),
      } as AxiosResponse);
    const { rerender } = render(<List error={failed(403)} />);
    expect(screen.getByText("No access")).toBeInTheDocument();
    rerender(<List error={failed(500)} />);
    expect(screen.getByText("Out of order")).toBeInTheDocument();
    expect(screen.getByText("req-1")).toBeInTheDocument();
  });
});
