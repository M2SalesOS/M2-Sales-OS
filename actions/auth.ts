"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPin, createSession, destroySession, isLocked } from "@/lib/auth";
import { MAX_PIN_ATTEMPTS, LOCK_DURATION_MINUTES } from "@/lib/constants";

const pinSchema = z.string().regex(/^\d{6}$/, "PIN muss aus 6 Ziffern bestehen.");

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function login(pin: string): Promise<LoginResult> {
  const parsed = pinSchema.safeParse(pin);
  if (!parsed.success) {
    return { ok: false, error: "PIN muss 6 Ziffern haben." };
  }

  const user = await prisma.user.findFirst();
  if (!user) {
    return { ok: false, error: "Kein Benutzer angelegt. Seed ausführen." };
  }

  if (isLocked(user)) {
    return { ok: false, error: "Zu viele Versuche. Bitte kurz warten." };
  }

  const valid = await verifyPin(pin, user.pinHash);
  if (!valid) {
    const attempts = user.failedAttempts + 1;
    const lock = attempts >= MAX_PIN_ATTEMPTS;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: lock ? 0 : attempts,
        lockedUntil: lock
          ? new Date(Date.now() + LOCK_DURATION_MINUTES * 60_000)
          : null,
      },
    });
    await prisma.auditLog.create({
      data: { userId: user.id, action: "LOGIN_FAILED", entity: "User", entityId: user.id },
    });
    return {
      ok: false,
      error: lock
        ? `Zu viele Fehlversuche. Gesperrt für ${LOCK_DURATION_MINUTES} Minuten.`
        : "Falscher PIN.",
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedAttempts: 0, lockedUntil: null },
  });

  const h = await headers();
  await createSession(user.id, {
    userAgent: h.get("user-agent") ?? undefined,
  });
  await prisma.auditLog.create({
    data: { userId: user.id, action: "LOGIN_SUCCESS", entity: "User", entityId: user.id },
  });

  return { ok: true };
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
