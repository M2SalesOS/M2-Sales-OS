"use client";

import { Plus } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { TaskBoard } from "./task-board";
import { TaskList } from "./task-list";
import { TaskDialog } from "./task-dialog";
import type { TaskView, CategoryOption } from "./types";
import { periodRange, todayISO } from "@/lib/dates";

function iso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function TasksView({
  tasks,
  categories,
}: {
  tasks: TaskView[];
  categories: CategoryOption[];
}) {
  const today = todayISO();
  const week = periodRange("week");
  const weekStart = iso(week.start);
  const weekEnd = iso(week.end);

  const todayTasks = tasks.filter((t) => t.deadlineISO === today);
  const weekTasks = tasks.filter(
    (t) => t.deadlineISO && t.deadlineISO >= weekStart && t.deadlineISO <= weekEnd,
  );

  return (
    <Tabs defaultValue="board" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <TabsList className="w-auto">
          <TabsTrigger value="board" className="flex-none">
            Board
          </TabsTrigger>
          <TabsTrigger value="list" className="flex-none">
            Liste
          </TabsTrigger>
          <TabsTrigger value="today" className="flex-none">
            Heute
          </TabsTrigger>
          <TabsTrigger value="week" className="flex-none">
            Woche
          </TabsTrigger>
        </TabsList>
        <TaskDialog categories={categories}>
          <Button>
            <Plus className="size-4" /> Neue Aufgabe
          </Button>
        </TaskDialog>
      </div>

      <TabsContent value="board">
        <TaskBoard tasks={tasks} categories={categories} />
      </TabsContent>
      <TabsContent value="list">
        <TaskList tasks={tasks} categories={categories} empty="Keine Aufgaben." />
      </TabsContent>
      <TabsContent value="today">
        <TaskList
          tasks={todayTasks}
          categories={categories}
          empty="Heute nichts fällig."
        />
      </TabsContent>
      <TabsContent value="week">
        <TaskList
          tasks={weekTasks}
          categories={categories}
          empty="Diese Woche nichts fällig."
        />
      </TabsContent>
    </Tabs>
  );
}
