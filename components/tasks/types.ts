import type { TaskStatus, TaskPriority } from "@/generated/prisma/client";

export interface TaskView {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadlineISO: string | null;
  recurring: boolean;
  categoryId: string | null;
  categoryName: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
}
