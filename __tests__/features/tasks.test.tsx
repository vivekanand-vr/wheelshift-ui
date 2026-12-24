import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Task, TaskBoard as Board } from "@/features/tasks/api";
import { TaskBoard } from "@/features/tasks/components/TaskBoard";
import {
  isOverdue,
  moveOnBoard,
  movesOf,
  TASK_FIELDS,
  toTags,
} from "@/features/tasks/utils";

const task = (id: number, changes: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  status: "TODO",
  priority: "MEDIUM",
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  ...changes,
});

const board: Board = {
  columns: {
    TODO: [task(1, { assigneeId: 7, assigneeName: "Asha Rao" }), task(2)],
    IN_PROGRESS: [],
    REVIEW: [],
    DONE: [task(3, { status: "DONE" })],
  },
  totals: { TODO: 2, IN_PROGRESS: 0, REVIEW: 0, DONE: 25 },
};

describe("moves of a task", () => {
  const manager = { userId: 1, isManager: true };
  const assignee = { userId: 7, isManager: false };

  it("managers may move to any other status", () => {
    expect(movesOf({ status: "REVIEW" }, manager)).toEqual([
      "TODO",
      "IN_PROGRESS",
      "DONE",
    ]);
  });

  it("assignees go one step ahead, up to the review", () => {
    const own = { assigneeId: 7 };
    expect(movesOf({ ...own, status: "TODO" }, assignee)).toEqual([
      "IN_PROGRESS",
    ]);
    expect(movesOf({ ...own, status: "IN_PROGRESS" }, assignee)).toEqual([
      "REVIEW",
    ]);
    expect(movesOf({ ...own, status: "REVIEW" }, assignee)).toEqual([]);
    expect(movesOf({ ...own, status: "DONE" }, assignee)).toEqual([]);
  });

  it("others do not move it, nor anybody a task without an assignee", () => {
    expect(movesOf({ status: "TODO", assigneeId: 8 }, assignee)).toEqual([]);
    expect(movesOf({ status: "TODO" }, assignee)).toEqual([]);
    expect(movesOf({ status: "TODO" }, { isManager: false })).toEqual([]);
  });
});

describe("board", () => {
  it("shows a move at once, with the counts", () => {
    const moved = moveOnBoard(board, 1, "IN_PROGRESS");
    expect(moved.columns.TODO.map(({ id }) => id)).toEqual([2]);
    expect(moved.columns.IN_PROGRESS).toMatchObject([
      { id: 1, status: "IN_PROGRESS" },
    ]);
    expect(moved.totals).toMatchObject({ TODO: 1, IN_PROGRESS: 1, DONE: 25 });
    expect(moveOnBoard(board, 99, "DONE")).toBe(board);
  });

  it("offers only permitted moves and says what is cut off", async () => {
    const onMove = jest.fn();
    const onOpen = jest.fn();
    render(
      <TaskBoard
        board={board}
        movesOf={(item) => movesOf(item, { userId: 7, isManager: false })}
        onMove={onMove}
        onOpen={onOpen}
      />
    );
    const user = userEvent.setup();
    expect(
      screen.queryByRole("button", { name: "Move Task 2" })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move Task 1" }));
    const items = screen.getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Move to in progress",
    ]);
    await user.click(items[0]);
    expect(onMove).toHaveBeenCalledWith(board.columns.TODO[0], "IN_PROGRESS");

    await user.click(screen.getByRole("button", { name: "Task 2" }));
    expect(onOpen).toHaveBeenCalledWith(2);
    expect(
      within(screen.getByRole("region", { name: "Done" })).getByText(
        "+24 more, see the list"
      )
    ).toBeInTheDocument();
  });
});

describe("task values", () => {
  it("only open tasks become overdue", () => {
    const now = new Date("2026-12-24T12:00:00Z");
    const dueDate = "2026-12-24T11:00:00Z";
    expect(isOverdue({ dueDate, status: "TODO" }, now)).toBe(true);
    expect(isOverdue({ dueDate, status: "DONE" }, now)).toBe(false);
    expect(isOverdue({ status: "TODO" }, now)).toBe(false);
  });

  it("reads tags from text", () => {
    expect(toTags(" paint, tyres ,, paint")).toEqual(["paint", "tyres"]);
    expect(toTags(" ")).toEqual([]);
  });

  it("asks for a title only", () => {
    expect(
      TASK_FIELDS.filter(({ required }) => required).map(({ name }) => name)
    ).toEqual(["title"]);
  });
});
