import type { TaskStatus, TaskPriority } from "@/generated/prisma/client";

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  BACKLOG: "Backlog",
  PLANNED: "Geplant",
  IN_PROGRESS: "In Arbeit",
  WAITING: "Warten",
  DONE: "Erledigt",
  ARCHIVED: "Archiviert",
};

// Spalten im Board (Archiviert wird ausgeblendet).
export const BOARD_COLUMNS: TaskStatus[] = [
  "BACKLOG",
  "PLANNED",
  "IN_PROGRESS",
  "WAITING",
  "DONE",
];

export const ALL_TASK_STATUSES: TaskStatus[] = [
  "BACKLOG",
  "PLANNED",
  "IN_PROGRESS",
  "WAITING",
  "DONE",
  "ARCHIVED",
];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  P0: "P0",
  P1: "P1",
  P2: "P2",
  P3: "P3",
};

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "outline";

export const PRIORITY_VARIANTS: Record<TaskPriority, BadgeVariant> = {
  P0: "danger",
  P1: "warning",
  P2: "default",
  P3: "outline",
};

export const ALL_PRIORITIES: TaskPriority[] = ["P0", "P1", "P2", "P3"];
