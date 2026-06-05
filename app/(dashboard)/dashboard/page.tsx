import Link from "next/link";
import { AlertTriangle, ChevronRight, Phone, MessageSquare, CalendarCheck, Trophy } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { periodRange, currentQuarter } from "@/lib/dates";
import {
  sumTotals,
  computeQuotas,
  computeBottleneck,
  trackStatus,
  STAGES,
  type TrackStatus,
} from "@/lib/calculations";
import { formatPercent, cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CashRing } from "@/components/dashboard/cash-ring";
import { BriefingDialog } from "@/components/dashboard/briefing-dialog";
import { ReportPopup } from "@/components/reports/report-popup";
import type { ReportSummary } from "@/components/reports/types";
import type { ReportData } from "@/lib/reports";
import { PRIORITY_LABELS, PRIORITY_VARIANTS } from "@/components/tasks/task-status";

const REPORT_TYPE_LABELS = {
  MID_MONTH: "Monatsmitte",
  MONTH_END: "Monatsabschluss",
} as const;
const reportDf = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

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

export default async function DashboardPage() {
  const now = new Date();
  const day = periodRange("day", now);
  const month = periodRange("month", now);
  const quarter = periodRange("quarter", now);

  const [
    user,
    settings,
    todayEntries,
    monthEntries,
    quarterEntries,
    closedMonth,
    closedQuarter,
    todayTasks,
    unseenReport,
  ] = await Promise.all([
    getCurrentUser(),
    prisma.userSettings.findFirst(),
    prisma.performanceEntry.findMany({
      where: { date: { gte: day.start, lte: day.end } },
    }),
    prisma.performanceEntry.findMany({
      where: { date: { gte: month.start, lte: month.end } },
    }),
    prisma.performanceEntry.findMany({
      where: { date: { gte: quarter.start, lte: quarter.end } },
    }),
    prisma.deal.findMany({
      where: { status: "CLOSED", closedAt: { gte: month.start, lte: month.end } },
      select: { cashCollection: true },
    }),
    prisma.deal.findMany({
      where: {
        status: "CLOSED",
        closedAt: { gte: quarter.start, lte: quarter.end },
      },
      select: { cashCollection: true },
    }),
    prisma.task.findMany({
      where: {
        status: { notIn: ["DONE", "ARCHIVED"] },
        deadline: { gte: day.start, lte: day.end },
      },
      orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
      select: { id: true, title: true, priority: true },
    }),
    prisma.report.findFirst({
      where: { seenAt: null },
      orderBy: { generatedAt: "desc" },
    }),
  ]);

  const todayTotals = sumTotals(todayEntries);
  const monthQuotas = computeQuotas(sumTotals(monthEntries));
  const bottleneck = computeBottleneck(sumTotals(quarterEntries));

  const istMonth = closedMonth.reduce((s, d) => s + Number(d.cashCollection), 0);
  const istQuarter = closedQuarter.reduce(
    (s, d) => s + Number(d.cashCollection),
    0,
  );
  const zielMonth = settings?.cashTargetMonth ?? 50000;
  const zielQuarter = settings?.cashTargetQuarter ?? 150000;

  const todayStats = [
    { icon: Phone, label: "Anwahlen", value: todayTotals.anwahlen },
    { icon: MessageSquare, label: "Gespräche", value: todayTotals.gespraeche },
    { icon: CalendarCheck, label: "Terminiert", value: todayTotals.terminiert },
    { icon: Trophy, label: "Closings", value: todayTotals.closings },
  ];

  const unseenSummary: ReportSummary | null = (() => {
    if (!unseenReport) return null;
    const d = unseenReport.data as unknown as ReportData;
    return {
      id: unseenReport.id,
      type: unseenReport.type,
      typeLabel: REPORT_TYPE_LABELS[unseenReport.type],
      periodLabel: `${reportDf.format(unseenReport.periodStart)} – ${reportDf.format(unseenReport.periodEnd)}`,
      generatedLabel: reportDf.format(unseenReport.generatedAt),
      cashCollection: d?.cashCollection ?? 0,
      closingRate: d?.closingRate ?? 0,
      showUpRate: d?.showUpRate ?? 0,
      openDealsCount: d?.openDealsCount ?? 0,
      closedDealsCount: d?.closedDealsCount ?? 0,
      bottleneck: d?.bottleneck?.label ?? null,
      steuerprognose: d?.steuerprognose ?? 0,
    };
  })();

  return (
    <div className="space-y-5 p-4 md:p-6">
      {unseenSummary ? (
        <ReportPopup report={unseenSummary} />
      ) : (
        <BriefingDialog
          data={{
            anwahlen: todayTotals.anwahlen,
            gespraeche: todayTotals.gespraeche,
            terminiert: todayTotals.terminiert,
            closings: todayTotals.closings,
            bottleneck: bottleneck
              ? `${bottleneck.label} (${formatPercent(bottleneck.value)})`
              : null,
            topTask: todayTasks[0]?.title ?? null,
          }}
        />
      )}

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Willkommen{user ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">
          Dein Command Center für heute.
        </p>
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

      {/* Karte 1: Heutige Zahlen */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {todayStats.map((s) => (
          <Card key={s.label} className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <s.icon className="size-3.5" /> {s.label}
            </div>
            <div className="mt-1 text-3xl font-semibold tabular-nums">
              {s.value}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Karte 3: Cash Collection Ring */}
        <Card className="flex flex-col items-center p-5">
          <div className="mb-2 self-start text-sm font-medium text-muted-foreground">
            Cash Collection
          </div>
          <CashRing
            month={{ ist: istMonth, ziel: zielMonth }}
            quarter={{ ist: istQuarter, ziel: zielQuarter }}
          />
        </Card>

        {/* Karte 2: Monats-Quoten */}
        <Card className="p-5">
          <div className="mb-4 text-sm font-medium text-muted-foreground">
            Monats-Quoten
          </div>
          <div className="space-y-3.5">
            {STAGES.map((stage) => {
              const value = monthQuotas[stage.key];
              const status = trackStatus(value, stage.target);
              const attainment = Math.min(100, (value / stage.target) * 100);
              return (
                <div key={stage.key}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{stage.label}</span>
                    <span className={cn("font-medium tabular-nums", STATUS_TEXT[status])}>
                      {formatPercent(value)}
                    </span>
                  </div>
                  <Progress
                    value={attainment}
                    className="mt-1.5 h-1.5"
                    indicatorClassName={STATUS_BAR[status]}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Karte 4: Offene Aufgaben heute */}
        <Card className="p-5">
          <Link
            href="/tasks"
            className="mb-4 flex items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <span>Aufgaben heute</span>
            <ChevronRight className="size-4" />
          </Link>
          {todayTasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Heute nichts fällig.
            </p>
          ) : (
            <div className="space-y-2">
              {todayTasks.slice(0, 6).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card/40 p-2.5"
                >
                  <span className="truncate text-sm">{t.title}</span>
                  <Badge variant={PRIORITY_VARIANTS[t.priority]}>
                    {PRIORITY_LABELS[t.priority]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
