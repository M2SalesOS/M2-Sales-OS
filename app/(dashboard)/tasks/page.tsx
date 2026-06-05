import { prisma } from "@/lib/db";
import { TasksView } from "@/components/tasks/tasks-view";
import type { TaskView } from "@/components/tasks/types";

export default async function TasksPage() {
  const [tasks, categories] = await Promise.all([
    prisma.task.findMany({
      where: { status: { not: "ARCHIVED" } },
      include: { category: { select: { name: true } } },
      orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
    }),
    prisma.taskCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const view: TaskView[] = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    deadlineISO: t.deadline ? t.deadline.toISOString().slice(0, 10) : null,
    recurring: t.recurring,
    categoryId: t.categoryId,
    categoryName: t.category?.name ?? null,
  }));

  return (
    <div className="p-4 md:p-6">
      <TasksView tasks={view} categories={categories} />
    </div>
  );
}
