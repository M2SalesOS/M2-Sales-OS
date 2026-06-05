import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createHash, randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { signSession, verifySession } from "@/lib/jwt";
import { SESSION_COOKIE, SESSION_DURATION_HOURS } from "@/lib/constants";
import type { User } from "@/generated/prisma/client";

// ---------- PIN ----------

export function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, 12);
}

export function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pin, hash);
}

export function isLocked(user: { lockedUntil: Date | null }): boolean {
  return user.lockedUntil !== null && user.lockedUntil > new Date();
}

// ---------- Sessions ----------

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function createSession(
  userId: string,
  meta?: { userAgent?: string; ip?: string },
): Promise<void> {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_HOURS * 3_600_000);
  const token = await signSession({ userId, sessionId });

  await prisma.authSession.create({
    data: {
      id: sessionId,
      userId,
      tokenHash: sha256(token),
      expiresAt,
      userAgent: meta?.userAgent,
      ip: meta?.ip,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const payload = await verifySession(token);
    if (payload) {
      await prisma.authSession.updateMany({
        where: { id: payload.sessionId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }
  cookieStore.delete(SESSION_COOKIE);
}

// Pro Request memoisiert (mehrere Server-Components teilen sich einen DB-Hit).
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifySession(token);
  if (!payload) return null;

  const session = await prisma.authSession.findUnique({
    where: { id: payload.sessionId },
  });
  if (
    !session ||
    session.revokedAt !== null ||
    session.expiresAt < new Date() ||
    session.tokenHash !== sha256(token)
  ) {
    return null;
  }

  return prisma.user.findUnique({ where: { id: payload.userId } });
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
