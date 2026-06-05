"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export interface ClientOption {
  id: string;
  name: string;
}

export async function listClients(): Promise<ClientOption[]> {
  await requireUser();
  const clients = await prisma.client.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  return clients;
}

const nameSchema = z.string().trim().min(2, "Name zu kurz").max(120);

export async function createClient(
  name: string,
): Promise<{ ok: true; client: ClientOption } | { ok: false; error: string }> {
  await requireUser();
  const parsed = nameSchema.safeParse(name);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültig" };
  }
  const client = await prisma.client.create({
    data: { name: parsed.data },
    select: { id: true, name: true },
  });
  revalidatePath("/performance");
  revalidatePath("/deals");
  return { ok: true, client };
}
