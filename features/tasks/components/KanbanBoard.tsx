"use client";

import { useMemo } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { useState } from "react";
import type { Task, TaskStatus, KanbanColumn } from "@/features/tasks/types";
import { KanbanColumnComponent } from "./KanbanColumn";
import { TASK_STATUSES, TASK_STATUS_DISPLAY } from "../constants";
import { TaskCard } from "./TaskCard";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface KanbanBoardProps {
  tasks: Task[];
  /** Without it the cards cannot be dragged. */
  onTaskMove?: (taskId: number, newStatus: TaskStatus) => void;
  onTaskClick: (task: Task) => void;
  onCreateTask?: () => void;
}

const COLUMNS: KanbanColumn[] = TASK_STATUSES.map((status) => ({
  id: status,
  title: TASK_STATUS_DISPLAY[status].label,
  tasks: [],
  color: TASK_STATUS_DISPLAY[status].dot,
}));

export function KanbanBoard({
  tasks,
  onTaskMove,
  onTaskClick,
  onCreateTask,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Group tasks by status
  const columns = useMemo(() => {
    const taskArray = Array.isArray(tasks) ? tasks : [];
    return COLUMNS.map((col) => ({
      ...col,
      tasks: taskArray.filter((task) => task.status === col.id),
    }));
  }, [tasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const taskArray = Array.isArray(tasks) ? tasks : [];
    const task = taskArray.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveTask(null);
      return;
    }

    const taskArray = Array.isArray(tasks) ? tasks : [];
    const activeTask = taskArray.find((t) => t.id === active.id);
    if (!activeTask) {
      setActiveTask(null);
      return;
    }

    // Check if dropped over a column or another task
    let newStatus: TaskStatus;

    // If dropped over a column container
    if (over.id.toString().startsWith("column-")) {
      newStatus = over.id.toString().replace("column-", "") as TaskStatus;
    } else {
      // Dropped over another task
      const overTask = taskArray.find((t) => t.id === over.id);
      if (!overTask) {
        setActiveTask(null);
        return;
      }
      newStatus = overTask.status;
    }

    // Only the status is saved: the API has no order within a column
    if (activeTask.status !== newStatus) {
      onTaskMove?.(activeTask.id, newStatus);
    }

    setActiveTask(null);
  };

  const handleDragCancel = () => {
    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={onTaskMove ? sensors : []}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <ScrollArea className="h-full w-full">
        <div className="flex h-full gap-4 pb-4">
          {columns.map((column) => (
            <KanbanColumnComponent
              key={column.id}
              column={column}
              onTaskClick={onTaskClick}
              onCreateTask={onCreateTask}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 opacity-80">
            <TaskCard task={activeTask} onClick={() => {}} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
