import { startOfMonth, endOfMonth, subMonths } from "date-fns";
import { prisma } from "@/lib/db";
import { sumTotals, computeQuotas, computeBottleneck } from "@/lib/calculations";
import { Prisma } from "@/generated/prisma/client";

export type ReportType = "MID_MONTH" | "MONTH_END";

export interface ReportData {
  cashCollection: number;
  umsatz: number;
  closingRate: number;
  showUpRate: number;
  openDealsCount: number;
  openDealsValue: number;
  closedDealsCount: number;
  bottleneck: { label: string; value: number } | null;
  steuerprognose: number;
}

function utcDate(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

export function reportPeriod(
  type: ReportType,
  now: Date = new Date(),
): { start: Date; end: Date } {
  if (type === "MID_MONTH") {
    // Monatsmitte: aktueller Monat bis heute
    return { start: startOfMonth(now), end: now };
  }
  // Monatsabschluss: kompletter Vormonat
  const prev = subMonths(now, 1);
  return { start: startOfMonth(prev), end: endOfMonth(prev) };
}

export async function generateReport(
  type: ReportType,
  now: Date = new Date(),
) {
  const { start, end } = reportPeriod(type, now);
  const periodStart = utcDate(start);
  const periodEnd = utcDate(end);

  // Idempotent: gleicher Typ + Periodenstart → nicht neu erzeugen.
  const existing = await prisma.report.findFirst({
    where: { type, periodStart },
  });
  if (existing) return existing;

  const [entries, closed, open] = await Promise.all([
    prisma.performanceEntry.findMany({
      where: { date: { gte: start, lte: end } },
    }),
    prisma.deal.findMany({
      where: { status: "CLOSED", closedAt: { gte: start, lte: end } },
      select: { cashCollection: true },
    }),
    prisma.deal.findMany({
      where: { status: { notIn: ["CLOSED", "CANCELED"] } },
      select: { cashCollection: true },
    }),
  ]);

  const totals = sumTotals(entries);
  const quotas = computeQuotas(totals);
  const bn = computeBottleneck(totals);
  const cashCollection = closed.reduce((s, d) => s + Number(d.cashCollection), 0);
  const openValue = open.reduce((s, d) => s + Number(d.cashCollection), 0);

  const data: ReportData = {
    cashCollection,
    umsatz: cashCollection,
    closingRate: quotas.closingrate,
    showUpRate: quotas.showUpRate,
    openDealsCount: open.length,
    openDealsValue: openValue,
    closedDealsCount: closed.length,
    bottleneck: bn ? { label: bn.label, value: bn.value } : null,
    steuerprognose: Math.round(cashCollection * 0.3), // P0: 30% vom Cash Flow
  };

  return prisma.report.create({
    data: {
      type,
      periodStart,
      periodEnd,
      data: data as unknown as Prisma.InputJsonValue,
    },
  });
}
