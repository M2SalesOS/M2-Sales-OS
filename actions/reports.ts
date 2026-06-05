"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { generateReport, type ReportType } from "@/lib/reports";

export async function markReportSeen(id: string): Promise<void> {
  await requireUser();
  await prisma.report.update({ where: { id }, data: { seenAt: new Date() } });
}

export async function generateReportNow(
  type: ReportType,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireUser();
  await generateReport(type);
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}
