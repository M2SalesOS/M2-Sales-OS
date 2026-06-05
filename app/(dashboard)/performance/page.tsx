import { AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/db";
import { listClients } from "@/actions/clients";
import { parsePeriod, periodRange, currentQuarter } from "@/lib/dates";
import {
  sumTotals,
  computeQuotas,
  computeBottleneck,
  trackStatus,
  STAGES,
  EMPTY_TOTALS,
  type FunnelTotals,
  type TrackStatus,
} from "@/lib/calculations";
import { formatPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PeriodFilter } from "@/components/performance/period-filter";
import { PerformanceEntryDialog } from "@/components/performance/performance-entry-dialog";
import {
  PerformanceCharts,
  type SeriesPoint,
} from "@/components/performance/performance-charts";

const STATUS_TEXT: Record<TrackStatus, string> = {
  on: "text-success",
  warn: "text-warning",
  off: "text-destructive",
};
const STATUS_BAR: Record<TrackStatus, string> = {
  on: "bg-success",
  warn: "bg-warning",
  off: "bg-destructive",
};

function dayLabel(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}.${m}`;
}

export default async function PerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: periodParam } = await searchParams;
  const period = parsePeriod(periodParam);
  const { start, end } = periodRange(period);
  const quarter = periodRange("quarter");

  const [entries, clients, quarterEntries] = await Promise.all([
    prisma.performanceEntry.findMany({
      where: { date: { gte: start, lte: end } },
      orderBy: { date: "asc" },
    }),
    listClients(),
    prisma.performanceEntry.findMany({
      where: { date: { gte: quarter.start, lte: quarter.end } },
    }),
  ]);

  const totals = sumTotals(entries);
  const quotas = computeQuotas(totals);
  const bottleneck = computeBottleneck(sumTotals(quarterEntries));

  // Tages-Serie für die Charts
  const dayMap = new Map<string, FunnelTotals>();
  for (const e of entries) {
    const key = e.date.toISOString().slice(0, 10);
    dayMap.set(key, sumTotals([dayMap.get(key) ?? { ...EMPTY_TOTALS }, e]));
  }
  const series: SeriesPoint[] = [...dayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([iso, t]) => {
      const q = computeQuotas(t);
      return {
        label: dayLabel(iso),
        anwahlen: t.anwahlen,
        gespraeche: t.gespraeche,
        terminiert: t.terminiert,
        closings: t.closings,
        gespraechsquote: Math.round(q.gespraechsquote * 100),
        terminierungsquote: Math.round(q.terminierungsquote * 100),
        closingrate: Math.round(q.closingrate * 100),
      };
    });

  const absolute = [
    { label: "Anwahlen", value: totals.anwahlen },
    { label: "Gespräche", value: totals.gespraeche },
    { label: "Terminiert", value: totals.terminiert },
    { label: "Closings", value: totals.closings },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodFilter value={period} />
        <PerformanceEntryDialog clients={clients} />
      </div>

      {bottleneck && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />
          <div className="text-sm">
            <span className="font-semibold">
              Aktueller Bottleneck Q{currentQuarter()}: {bottleneck.label} (
              {formatPercent(bottleneck.value)})
            </span>
            <p className="mt-0.5 text-muted-foreground">{bottleneck.explanation}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const value = quotas[stage.key];
          const status = trackStatus(value, stage.target);
          const attainment = Math.min(100, (value / stage.target) * 100);
          return (
            <Card key={stage.key} className="p-4">
              <div className="text-xs text-muted-foreground">{stage.label}</div>
              <div
                className={cn(
                  "mt-1 text-2xl font-semibold tabular-nums",
                  STATUS_TEXT[status],
                )}
              >
                {formatPercent(value)}
              </div>
              <Progress
                value={attainment}
                className="mt-3 h-1.5"
                indicatorClassName={STATUS_BAR[status]}
              />
              <div className="mt-1.5 text-[11px] text-muted-foreground">
                Ziel {formatPercent(stage.target)}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {absolute.map((a) => (
          <Card key={a.label} className="p-4">
            <div className="text-xs text-muted-foreground">{a.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">
              {a.value}
            </div>
          </Card>
        ))}
      </div>

      <PerformanceCharts data={series} />
    </div>
  );
}
