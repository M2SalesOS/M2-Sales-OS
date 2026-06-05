"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser, verifyPin, hashPin } from "@/lib/auth";

export type ActionResult = { ok: true } | { ok: false; error: string };

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name fehlt").max(120),
  email: z.string().trim().email("Ungültige E-Mail"),
});

export async function updateProfile(
  name: string,
  email: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({ name, email });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, email: parsed.data.email },
  });
  revalidatePath("/settings");
  return { ok: true };
}

const companySchema = z.object({
  name: z.string().trim().min(1, "Name fehlt").max(200),
  address: z.string().trim().max(500).nullable().optional(),
  taxNumber: z.string().trim().max(60).nullable().optional(),
  vatId: z.string().trim().max(60).nullable().optional(),
  logoUrl: z.string().trim().url("Ungültige URL").nullable().optional().or(z.literal("")),
});

export async function updateCompany(input: {
  name: string;
  address?: string | null;
  taxNumber?: string | null;
  vatId?: string | null;
  logoUrl?: string | null;
}): Promise<ActionResult> {
  await requireUser();
  const parsed = companySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const d = parsed.data;
  const existing = await prisma.company.findFirst();
  const data = {
    name: d.name,
    address: d.address || null,
    taxNumber: d.taxNumber || null,
    vatId: d.vatId || null,
    logoUrl: d.logoUrl || null,
  };
  if (existing) {
    await prisma.company.update({ where: { id: existing.id }, data });
  } else {
    await prisma.company.create({ data });
  }
  revalidatePath("/settings");
  return { ok: true };
}

const pinSchema = z.string().regex(/^\d{6}$/, "PIN muss 6 Ziffern haben");

export async function changePin(
  current: string,
  next: string,
): Promise<ActionResult> {
  const user = await requireUser();
  if (!pinSchema.safeParse(next).success) {
    return { ok: false, error: "Neuer PIN muss 6 Ziffern haben." };
  }
  const valid = await verifyPin(current, user.pinHash);
  if (!valid) return { ok: false, error: "Aktueller PIN ist falsch." };
  const pinHash = await hashPin(next);
  await prisma.user.update({ where: { id: user.id }, data: { pinHash } });
  await prisma.auditLog.create({
    data: { userId: user.id, action: "PIN_CHANGED", entity: "User", entityId: user.id },
  });
  return { ok: true };
}

const targetsSchema = z.object({
  cashTargetMonth: z.coerce.number().int().min(0).max(100_000_000),
  cashTargetQuarter: z.coerce.number().int().min(0).max(100_000_000),
});

export async function updateTargets(
  cashTargetMonth: number,
  cashTargetQuarter: number,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = targetsSchema.safeParse({ cashTargetMonth, cashTargetQuarter });
  if (!parsed.success) {
    return { ok: false, error: "Ungültige Ziele." };
  }
  await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: parsed.data,
    create: { userId: user.id, ...parsed.data },
  });
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}
