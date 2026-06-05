import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";
import { QUOTES } from "../lib/quotes";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL/DIRECT_URL fehlt in .env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const pin = process.env.SEED_PIN ?? "112358";
  const pinHash = await bcrypt.hash(pin, 12);

  // Company
  const company = await prisma.company.findFirst();
  if (!company) {
    await prisma.company.create({
      data: { name: "M² Sales Consulting GmbH" },
    });
    console.log("✓ Company angelegt");
  }

  // User (single user)
  const existingUser = await prisma.user.findFirst();
  if (!existingUser) {
    await prisma.user.create({
      data: {
        name: "Mario Marino",
        email: "mario110502@icloud.com",
        pinHash,
        settings: { create: {} },
      },
    });
    console.log(`✓ User angelegt — Login-PIN: ${pin}`);
  } else {
    console.log("• User existiert bereits — übersprungen");
  }

  // Daily Quotes
  for (let i = 0; i < QUOTES.length; i++) {
    await prisma.dailyQuote.upsert({
      where: { id: `quote-${i}` },
      update: { text: QUOTES[i], order: i, active: true },
      create: { id: `quote-${i}`, text: QUOTES[i], order: i },
    });
  }
  console.log(`✓ ${QUOTES.length} Sprüche gesetzt`);

  // Task-Kategorien
  for (const name of ["Sales", "Admin", "Strategie", "Privat"]) {
    await prisma.taskCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("✓ Task-Kategorien gesetzt");

  console.log("Seed fertig.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
