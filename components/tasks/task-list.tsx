"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Check, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { updateTaskStatus, deleteTask } from "@/actions/tasks";
import { formatDateDE, cn } from "@/lib/utils";
import {
  TASK_STATUS_LABELS,
  PRIORITY_LABELS,
  PRIORITY_VARIANTS,
} from "./task-status";
import { TaskDialog } from "./task-dialog";
import type { TaskView, CategoryOption } from "./types";

export function TaskList({
  tasks,
  categories,
  empty,
}: {
  tasks: TaskView[];
  categories: CategoryOption[];
  empty: string;
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {empty}
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {tasks.map((t) => (
        <TaskRow key={t.id} task={t} categories={categories} />
      ))}
    </div>
  );
}

function TaskRow({
  task,
  categories,
}: {
  task: TaskView;
  categories: CategoryOption[];
}) {
  const [pending, startTransition] = useTransition();
  const done = task.status === "DONE";

  const toggle = () => {
    startTransition(async () => {
      const res = await updateTaskStatus(task.id, done ? "BACKLOG" : "DONE");
      if (!res.ok) toast.error(res.error);
    });
  };

  const remove = () => {
    startTransition(async () => {
      const res = await deleteTask(task.id);
      if (res.ok) toast.success("Aufgabe gelöscht");
      else toast.error(res.error);
    });
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-label="Erledigt umschalten"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
          done
            ? "border-success bg-success text-background"
            : "border-muted-foreground/40 hover:border-foreground",
        )}
      >
        {done && <Check className="size-3" />}
      </button>

      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "text-sm font-medium",
            done && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <Badge variant={PRIORITY_VARIANTS[task.priority]}>
            {PRIORITY_LABELS[task.priority]}
          </Badge>
          <Badge variant="outline">{TASK_STATUS_LABELS[task.status]}</Badge>
          {task.categoryName && (
            <span className="text-[11px] text-muted-foreground">
              {task.categoryName}
            </span>
          )}
          {task.deadlineISO && (
            <span className="text-[11px] text-muted-foreground">
              {formatDateDE(task.deadlineISO)}
            </span>
          )}
        </div>
      </div>

      <TaskDialog categories={categories} task={task}>
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground"
          aria-label="Bearbeiten"
        >
          <Pencil className="size-4" />
        </button>
      </TaskDialog>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="text-muted-foreground hover:text-destructive"
        aria-label="Löschen"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
