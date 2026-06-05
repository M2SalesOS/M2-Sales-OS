"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateOnlyFromISO } from "@/lib/dates";

const num = z.coerce.number().int().min(0).max(100000).default(0);

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  clientId: z.string().nullable().optional(),
  // Setting
  anwahlen: num,
  gespraeche: num,
  unqualifiziert: num,
  terminiert: num,
  // Closing
  termineKalender: num,
  showUps: num,
  followUps: num,
  downsellings: num,
  closings: num,
});

export type PerformanceInput = z.input<typeof schema>;

export async function savePerformance(
  raw: PerformanceInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireUser();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Ungültige Eingabe." };
  }
  const d = parsed.data;
  const date = dateOnlyFromISO(d.date);
  const clientId = d.clientId ?? null;

  const data = {
    anwahlen: d.anwahlen,
    gespraeche: d.gespraeche,
    unqualifiziert: d.unqualifiziert,
    terminiert: d.terminiert,
    termineKalender: d.termineKalender,
    showUps: d.showUps,
    followUps: d.followUps,
    downsellings: d.downsellings,
    closings: d.closings,
  };

  // Manueller Upsert: @@unique([date, clientId]) dedupliziert NULL-clientId in Postgres nicht.
  const existing = await prisma.performanceEntry.findFirst({
    where: { date, clientId },
    select: { id: true },
  });

  if (existing) {
    await prisma.performanceEntry.update({ where: { id: existing.id }, data });
  } else {
    await prisma.performanceEntry.create({ data: { date, clientId, ...data } });
  }

  revalidatePath("/performance");
  revalidatePath("/dashboard");
  return { ok: true };
}
