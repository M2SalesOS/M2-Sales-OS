import { SignJWT, jwtVerify } from "jose";
import { SESSION_DURATION_HOURS } from "@/lib/constants";

// jose läuft sowohl in Node- als auch Edge-Runtime → nutzbar in proxy.ts UND Server-Code.

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET ist nicht gesetzt.");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  sessionId: string;
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ userId: payload.userId, sessionId: payload.sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.userId === "string" &&
      typeof payload.sessionId === "string"
    ) {
      return { userId: payload.userId, sessionId: payload.sessionId };
    }
    return null;
  } catch {
    return null;
  }
}
