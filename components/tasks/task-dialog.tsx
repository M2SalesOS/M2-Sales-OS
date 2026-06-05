"use client";

import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { createTask, updateTask } from "@/actions/tasks";
import type { TaskView, CategoryOption } from "./types";
import {
  ALL_TASK_STATUSES,
  ALL_PRIORITIES,
  TASK_STATUS_LABELS,
  PRIORITY_LABELS,
} from "./task-status";
import type { TaskStatus, TaskPriority } from "@/generated/prisma/client";

const NO_CATEGORY = "__none";

export function TaskDialog({
  categories,
  task,
  defaultStatus,
  children,
}: {
  categories: CategoryOption[];
  task?: TaskView;
  defaultStatus?: TaskStatus;
  children: ReactNode;
}) {
  const isEdit = Boolean(task);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [categoryId, setCategoryId] = useState<string | null>(
    task?.categoryId ?? null,
  );
  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? defaultStatus ?? "BACKLOG",
  );
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "P2");
  const [deadline, setDeadline] = useState(task?.deadlineISO ?? "");
  const [recurring, setRecurring] = useState(task?.recurring ?? false);
  const [pending, startTransition] = useTransition();

  const reset = () => {
    setTitle("");
    setDescription("");
    setCategoryId(null);
    setStatus(defaultStatus ?? "BACKLOG");
    setPriority("P2");
    setDeadline("");
    setRecurring(false);
  };

  const submit = () => {
    startTransition(async () => {
      const payload = {
        title,
        description: description.trim() || null,
        categoryId,
        status,
        priority,
        deadline: deadline || null,
        recurring,
      };
      const res =
        isEdit && task
          ? await updateTask(task.id, payload)
          : await createTask(payload);
      if (res.ok) {
        toast.success(isEdit ? "Aufgabe aktualisiert" : "Aufgabe erstellt");
        setOpen(false);
        if (!isEdit) reset();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Aufgabe bearbeiten" : "Neue Aufgabe"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="t-title">Titel</Label>
            <Input
              id="t-title"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Was ist zu tun?"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="t-desc">Beschreibung</Label>
            <Textarea
              id="t-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="optional"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as TaskStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_TASK_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {TASK_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priorität</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as TaskPriority)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Kategorie</Label>
              <Select
                value={categoryId ?? NO_CATEGORY}
                onValueChange={(v) =>
                  setCategoryId(v === NO_CATEGORY ? null : v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CATEGORY}>Keine</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-deadline">Deadline</Label>
              <Input
                id="t-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <Label htmlFor="t-recurring">Wiederkehrend</Label>
            <Switch
              id="t-recurring"
              checked={recurring}
              onCheckedChange={setRecurring}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" type="button" onClick={() => setOpen(false)}>
            Abbrechen
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={pending || title.trim().length === 0}
          >
            {pending ? "Speichert …" : isEdit ? "Speichern" : "Erstellen"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
