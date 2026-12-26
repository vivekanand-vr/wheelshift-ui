"use client";

import { useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { ArrowRightLeft } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusTone, TONES } from "@/lib/constants/status";
import { enumLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Task, TaskBoard as Board, TaskStatus } from "../api";
import { TASK_STATUSES } from "../utils";
import { Assignee, DueDate, Tags } from "./TaskParts";

interface TaskCardProps {
  task: Task;
  /** Where this user may move the task */
  moves: TaskStatus[];
  onMove?: (status: TaskStatus) => void;
  onOpen?: () => void;
}

function TaskCard({ task, moves, onMove, onOpen }: TaskCardProps) {
  return (
    <Card
      className={cn(
        "hover:border-primary/50 relative gap-3 p-4 text-sm transition-[border-color,box-shadow] hover:shadow-md",
        moves.length > 0 && "md:cursor-grab"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          // The whole card opens the task; the menu lies above it
          className="focus-visible:after:ring-ring/50 cursor-[inherit] text-left font-medium break-words outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] max-md:cursor-pointer"
        >
          {task.title}
        </button>
        <StatusBadge status={task.priority} className="shrink-0" />
      </div>
      <Tags tags={task.tags} />
      <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 flex-col gap-2">
          <DueDate task={task} />
          <Assignee name={task.assigneeName} />
        </div>
        {moves.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="relative self-end"
                title="Move"
                aria-label={`Move ${task.title}`}
              >
                <ArrowRightLeft />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {moves.map((status) => (
                <DropdownMenuItem key={status} onClick={() => onMove?.(status)}>
                  Move to {enumLabel(status).toLowerCase()}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Card>
  );
}

function DraggableCard(props: TaskCardProps) {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: props.task.id,
    data: props,
    disabled: props.moves.length === 0,
  });
  return (
    // Without a mouse, the menu on the card does the same
    <li
      ref={setNodeRef}
      {...listeners}
      className={cn(isDragging && "opacity-40")}
    >
      <TaskCard {...props} />
    </li>
  );
}

interface ColumnProps {
  status: TaskStatus;
  total: number;
  /** A card is on its way: may it be dropped here? */
  drop?: "allowed" | "refused";
  className?: string;
  children: ReactNode;
}

function Column({ status, total, drop, className, children }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    disabled: drop === "refused",
  });
  return (
    <section
      ref={setNodeRef}
      aria-label={enumLabel(status)}
      className={cn(
        "bg-secondary/60 min-h-60 flex-col gap-3 rounded-xl border border-transparent p-3 transition-colors",
        drop === "refused" && "opacity-50",
        drop === "allowed" && "border-ring border-dashed",
        isOver && "bg-accent",
        className
      )}
    >
      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold">
        <span
          className={cn("size-2.5 rounded-full", TONES[statusTone(status)].dot)}
          aria-hidden
        />
        {enumLabel(status)}
        <span className="bg-card text-muted-foreground ml-auto min-w-6 rounded-full border px-1.5 text-center text-xs leading-5 font-medium tabular-nums">
          {total}
        </span>
      </h2>
      {children}
    </section>
  );
}

interface TaskBoardProps {
  board: Board;
  movesOf: (task: Task) => TaskStatus[];
  onMove: (task: Task, status: TaskStatus) => void;
  onOpen: (id: number) => void;
}

/** Four columns; on a phone one at a time. */
export function TaskBoard({ board, movesOf, onMove, onOpen }: TaskBoardProps) {
  const [shown, setShown] = useState<TaskStatus>("TODO");
  const [dragged, setDragged] = useState<Task>();
  // Fingers scroll the page, so only a mouse drags
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } })
  );
  const targets = dragged && movesOf(dragged);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={({ active }) => setDragged(active.data.current?.task)}
      onDragCancel={() => setDragged(undefined)}
      onDragEnd={({ over }) => {
        const status = over?.id as TaskStatus | undefined;
        if (dragged && status && targets?.includes(status))
          onMove(dragged, status);
        setDragged(undefined);
      }}
    >
      <div
        role="group"
        aria-label="Status"
        className="flex flex-wrap gap-2 md:hidden"
      >
        {TASK_STATUSES.map((status) => (
          <Button
            key={status}
            size="sm"
            variant="outline"
            aria-pressed={status === shown}
            onClick={() => setShown(status)}
          >
            {enumLabel(status)} ({board.totals[status]})
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUSES.map((status) => {
          const tasks = board.columns[status];
          const hidden = board.totals[status] - tasks.length;
          return (
            <Column
              key={status}
              status={status}
              total={board.totals[status]}
              drop={
                dragged && status !== dragged.status
                  ? targets?.includes(status)
                    ? "allowed"
                    : "refused"
                  : undefined
              }
              className={status === shown ? "flex" : "hidden md:flex"}
            >
              {tasks.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {tasks.map((task) => (
                    <DraggableCard
                      key={task.id}
                      task={task}
                      moves={movesOf(task)}
                      onMove={(target) => onMove(task, target)}
                      onOpen={() => onOpen(task.id)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground py-8 text-center text-sm">
                  No tasks
                </p>
              )}
              {hidden > 0 && (
                <p className="text-muted-foreground text-center text-xs">
                  +{hidden} more, see the list
                </p>
              )}
            </Column>
          );
        })}
      </div>
      <DragOverlay>
        {dragged && <TaskCard task={dragged} moves={targets ?? []} />}
      </DragOverlay>
    </DndContext>
  );
}
