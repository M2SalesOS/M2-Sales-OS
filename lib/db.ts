import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prisma 7: Laufzeit-Verbindung über den pg-Driver-Adapter (kein Rust-Engine mehr).
// DATABASE_URL = gepoolte Supabase-Verbindung (PgBouncer, Port 6543).

const globalForPrisma = globalThis as unknown as { __m2Prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL ist nicht gesetzt. Supabase-Connection-String in .env eintragen.",
    );
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function getPrisma(): PrismaClient {
  if (!globalForPrisma.__m2Prisma) {
    globalForPrisma.__m2Prisma = createPrismaClient();
  }
  return globalForPrisma.__m2Prisma;
}

// Lazy Proxy: Client (und der DATABASE_URL-Check) entsteht erst bei der ersten echten
// Query — so bricht `next build` ohne DB-Credentials nicht ab.
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
