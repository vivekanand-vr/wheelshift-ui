import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { KanbanBoard } from "@/features/tasks/components/KanbanBoard";
import { TaskDetailModal } from "@/features/tasks/components/TaskDetailModal";
import type { PickerProps } from "@/components/pickers/EntityPicker";
import type { Task } from "@/features/tasks/types";

jest.mock("@/components/pickers", () => ({
  EmployeePicker: ({ value, onChange }: PickerProps<{ name: string }>) => (
    <button type="button" onClick={() => onChange(null)}>
      {value?.name ?? "Unassigned"}
    </button>
  ),
}));

const task: Task = {
  id: 1,
  title: "Wash the car",
  description: "",
  status: "REVIEW",
  priority: "HIGH",
  assigneeId: 7,
  assigneeName: "Test Person",
  dueDate: "2020-01-01T10:00:00",
  createdAt: "",
  updatedAt: "",
};

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("tasks", () => {
  it("shows the four API statuses as columns", () => {
    render(
      <KanbanBoard
        tasks={[task]}
        onTaskMove={jest.fn()}
        onTaskClick={jest.fn()}
      />
    );
    for (const title of ["To do", "In progress", "In review", "Done"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(screen.queryByText("Cancelled")).not.toBeInTheDocument();
    expect(screen.getByText("Wash the car")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("does not resend an unchanged due date", async () => {
    const onSave = jest.fn();
    render(
      <TaskDetailModal open task={task} onClose={jest.fn()} onSave={onSave} />
    );
    fireEvent.click(screen.getByRole("button", { name: /update task/i }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0]).toMatchObject({
      id: 1,
      status: "REVIEW",
      dueDate: undefined,
      unassign: false,
    });
  });

  it("is read-only without the right to save", () => {
    render(<TaskDetailModal open task={task} onClose={jest.fn()} />);
    expect(screen.getByText("Task Details")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Wash the car")).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: /update task|delete/i })
    ).not.toBeInTheDocument();
  });

  it("unassigns when the assignee is cleared", async () => {
    const onSave = jest.fn();
    render(
      <TaskDetailModal open task={task} onClose={jest.fn()} onSave={onSave} />
    );
    fireEvent.click(screen.getByRole("button", { name: "Test Person" }));
    fireEvent.click(screen.getByRole("button", { name: /update task/i }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0]).toMatchObject({
      assigneeId: undefined,
      unassign: true,
    });
  });

  it("sends a new due date as the end of that day", async () => {
    const onSave = jest.fn();
    render(
      <TaskDetailModal open task={task} onClose={jest.fn()} onSave={onSave} />
    );
    fireEvent.change(screen.getByLabelText("Due Date"), {
      target: { value: "2030-05-06" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update task/i }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    // The API stores and returns UTC; read back, it is the same local day
    const sent = new Date(`${onSave.mock.calls[0][0].dueDate}Z`);
    expect(sent).toEqual(new Date(2030, 4, 6, 23, 59, 59));
  });
});
