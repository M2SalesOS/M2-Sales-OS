"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateOnlyFromISO } from "@/lib/dates";

export type ActionResult = { ok: true } | { ok: false; error: string };

const STATUSES = [
  "SIGNED",
  "FINANCING",
  "KLARNA",
  "PAYPAL",
  "CLOSED",
  "CANCELED",
  "UNCLEAR",
] as const;

const dealSchema = z.object({
  clientId: z.string().nullable().optional(),
  endCustomer: z.string().trim().min(1, "Endkunde fehlt").max(200),
  productName: z.string().trim().max(200).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cashCollection: z.coerce.number().min(0).max(100_000_000),
  status: z.enum(STATUSES),
  note: z.string().trim().max(2000).nullable().optional(),
});

export type DealInput = z.input<typeof dealSchema>;

function revalidate() {
  revalidatePath("/deals");
  revalidatePath("/dashboard");
}

export async function createDeal(raw: DealInput): Promise<ActionResult> {
  await requireUser();
  const parsed = dealSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const d = parsed.data;
  const deal = await prisma.deal.create({
    data: {
      clientId: d.clientId ?? null,
      endCustomer: d.endCustomer,
      productName: d.productName ?? null,
      date: dateOnlyFromISO(d.date),
      cashCollection: d.cashCollection,
      status: d.status,
      note: d.note ?? null,
      closedAt: d.status === "CLOSED" ? new Date() : null,
      history: { create: { toStatus: d.status } },
    },
  });
  await prisma.auditLog.create({
    data: {
      action: "DEAL_CREATED",
      entity: "Deal",
      entityId: deal.id,
      meta: { status: d.status, cashCollection: d.cashCollection },
    },
  });
  revalidate();
  return { ok: true };
}

export async function updateDeal(
  id: string,
  raw: DealInput,
): Promise<ActionResult> {
  await requireUser();
  const parsed = dealSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const existing = await prisma.deal.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Deal nicht gefunden." };
  const d = parsed.data;

  await prisma.deal.update({
    where: { id },
    data: {
      clientId: d.clientId ?? null,
      endCustomer: d.endCustomer,
      productName: d.productName ?? null,
      date: dateOnlyFromISO(d.date),
      cashCollection: d.cashCollection,
      status: d.status,
      note: d.note ?? null,
      closedAt:
        d.status === "CLOSED" ? (existing.closedAt ?? new Date()) : null,
    },
  });

  if (existing.status !== d.status) {
    await prisma.dealStatusHistory.create({
      data: { dealId: id, fromStatus: existing.status, toStatus: d.status },
    });
    await prisma.auditLog.create({
      data: {
        action: "DEAL_STATUS_CHANGED",
        entity: "Deal",
        entityId: id,
        meta: { from: existing.status, to: d.status },
      },
    });
  }
  revalidate();
  return { ok: true };
}

const statusSchema = z.enum(STATUSES);

export async function changeDealStatus(
  id: string,
  toStatus: string,
): Promise<ActionResult> {
  await requireUser();
  const parsed = statusSchema.safeParse(toStatus);
  if (!parsed.success) return { ok: false, error: "Ungültiger Status." };
  if (parsed.data === "CLOSED") {
    return { ok: false, error: "Schließen läuft über den Close-Flow." };
  }

  const existing = await prisma.deal.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Deal nicht gefunden." };
  if (existing.status === parsed.data) return { ok: true };

  await prisma.deal.update({
    where: { id },
    data: { status: parsed.data, closedAt: null },
  });
  await prisma.dealStatusHistory.create({
    data: { dealId: id, fromStatus: existing.status, toStatus: parsed.data },
  });
  await prisma.auditLog.create({
    data: {
      action: "DEAL_STATUS_CHANGED",
      entity: "Deal",
      entityId: id,
      meta: { from: existing.status, to: parsed.data },
    },
  });
  revalidate();
  return { ok: true };
}

// 2-Stufen-Close: Status CLOSED + Provision bestätigt.
export async function closeDeal(id: string): Promise<ActionResult> {
  await requireUser();
  const existing = await prisma.deal.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Deal nicht gefunden." };

  await prisma.deal.update({
    where: { id },
    data: { status: "CLOSED", closedAt: new Date(), commissionPaid: true },
  });
  await prisma.dealStatusHistory.create({
    data: {
      dealId: id,
      fromStatus: existing.status,
      toStatus: "CLOSED",
      note: "Geschlossen + Provision bestätigt",
    },
  });
  await prisma.auditLog.create({
    data: {
      action: "DEAL_CLOSED",
      entity: "Deal",
      entityId: id,
      meta: { cashCollection: Number(existing.cashCollection) },
    },
  });
  revalidate();
  return { ok: true };
}
