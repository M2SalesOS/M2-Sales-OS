"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { updateTaskStatus } from "@/actions/tasks";
import { formatDateDE, cn } from "@/lib/utils";
import {
  BOARD_COLUMNS,
  TASK_STATUS_LABELS,
  PRIORITY_LABELS,
  PRIORITY_VARIANTS,
} from "./task-status";
import { TaskDialog } from "./task-dialog";
import type { TaskView, CategoryOption } from "./types";
import type { TaskStatus } from "@/generated/prisma/client";

export function TaskBoard({
  tasks: initial,
  categories,
}: {
  tasks: TaskView[];
  categories: CategoryOption[];
}) {
  const [tasks, setTasks] = useState<TaskView[]>(initial);
  useEffect(() => setTasks(initial), [initial]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const onDragEnd = (e: DragEndEvent) => {
    const overId = e.over?.id as string | undefined;
    const id = e.active.id as string;
    if (!overId || !BOARD_COLUMNS.includes(overId as TaskStatus)) return;
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === overId) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: overId as TaskStatus } : t,
      ),
    );
    updateTaskStatus(id, overId).then((r) => {
      if (!r.ok) toast.error(r.error);
    });
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {BOARD_COLUMNS.map((col) => (
          <Column
            key={col}
            status={col}
            tasks={tasks.filter((t) => t.status === col)}
            categories={categories}
          />
        ))}
      </div>
    </DndContext>
  );
}

function Column({
  status,
  tasks,
  categories,
}: {
  status: TaskStatus;
  tasks: TaskView[];
  categories: CategoryOption[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-40 flex-col gap-2 rounded-xl border border-border bg-card/30 p-2 transition-colors",
        isOver && "border-primary/50 bg-accent/40",
      )}
    >
      <div className="flex items-center justify-between px-1 py-1 text-xs font-medium text-muted-foreground">
        <span>{TASK_STATUS_LABELS[status]}</span>
        <span>{tasks.length}</span>
      </div>
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} categories={categories} />
      ))}
    </div>
  );
}

function TaskCard({
  task,
  categories,
}: {
  task: TaskView;
  categories: CategoryOption[];
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-lg border border-border bg-card p-3 shadow-sm",
        isDragging && "z-10 opacity-70",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          {...listeners}
          {...attributes}
          className="min-w-0 flex-1 cursor-grab touch-none active:cursor-grabbing"
        >
          <div className="text-sm font-medium leading-snug">{task.title}</div>
        </div>
        <TaskDialog categories={categories} task={task}>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Bearbeiten"
          >
            <Pencil className="size-3.5" />
          </button>
        </TaskDialog>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge variant={PRIORITY_VARIANTS[task.priority]}>
          {PRIORITY_LABELS[task.priority]}
        </Badge>
        {task.categoryName && <Badge variant="outline">{task.categoryName}</Badge>}
        {task.deadlineISO && (
          <span className="text-[11px] text-muted-foreground">
            {formatDateDE(task.deadlineISO)}
          </span>
        )}
      </div>
    </div>
  );
}
