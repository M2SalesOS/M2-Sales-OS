"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateOnlyFromISO } from "@/lib/dates";

export type ActionResult = { ok: true } | { ok: false; error: string };

const STATUSES = [
  "BACKLOG",
  "PLANNED",
  "IN_PROGRESS",
  "WAITING",
  "DONE",
  "ARCHIVED",
] as const;
const PRIORITIES = ["P0", "P1", "P2", "P3"] as const;

const taskSchema = z.object({
  title: z.string().trim().min(1, "Titel fehlt").max(200),
  description: z.string().trim().max(4000).nullable().optional(),
  categoryId: z.string().nullable().optional(),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  recurring: z.boolean().optional(),
});

export type TaskInput = z.input<typeof taskSchema>;

function revalidate() {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function createTask(raw: TaskInput): Promise<ActionResult> {
  await requireUser();
  const parsed = taskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const d = parsed.data;
  await prisma.task.create({
    data: {
      title: d.title,
      description: d.description ?? null,
      categoryId: d.categoryId ?? null,
      status: d.status,
      priority: d.priority,
      deadline: d.deadline ? dateOnlyFromISO(d.deadline) : null,
      recurring: d.recurring ?? false,
      completedAt: d.status === "DONE" ? new Date() : null,
    },
  });
  revalidate();
  return { ok: true };
}

export async function updateTask(
  id: string,
  raw: TaskInput,
): Promise<ActionResult> {
  await requireUser();
  const parsed = taskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const d = parsed.data;
  await prisma.task.update({
    where: { id },
    data: {
      title: d.title,
      description: d.description ?? null,
      categoryId: d.categoryId ?? null,
      status: d.status,
      priority: d.priority,
      deadline: d.deadline ? dateOnlyFromISO(d.deadline) : null,
      recurring: d.recurring ?? false,
      completedAt: d.status === "DONE" ? new Date() : null,
    },
  });
  revalidate();
  return { ok: true };
}

const statusSchema = z.enum(STATUSES);

export async function updateTaskStatus(
  id: string,
  status: string,
): Promise<ActionResult> {
  await requireUser();
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Ungültiger Status." };
  await prisma.task.update({
    where: { id },
    data: {
      status: parsed.data,
      completedAt: parsed.data === "DONE" ? new Date() : null,
    },
  });
  revalidate();
  return { ok: true };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  await requireUser();
  await prisma.task.delete({ where: { id } });
  revalidate();
  return { ok: true };
}
