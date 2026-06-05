import { formatEUR, formatPercent } from "@/lib/utils";
import type { ReportSummary } from "./types";

export function ReportDetail({ report }: { report: ReportSummary }) {
  const rows: [string, string][] = [
    ["Cash Collection", formatEUR(report.cashCollection)],
    ["Closingrate", formatPercent(report.closingRate)],
    ["Show-Up-Rate", formatPercent(report.showUpRate)],
    ["Offene Deals", String(report.openDealsCount)],
    ["Geschlossene Deals", String(report.closedDealsCount)],
    ["Bottleneck", report.bottleneck ?? "—"],
    ["Steuerprognose (30%)", formatEUR(report.steuerprognose)],
  ];
  return (
    <div className="space-y-0">
      {rows.map(([k, v]) => (
        <div
          key={k}
          className="flex justify-between border-b border-border/60 py-2 text-sm last:border-0"
        >
          <span className="text-muted-foreground">{k}</span>
          <span className="font-medium tabular-nums">{v}</span>
        </div>
      ))}
    </div>
  );
}
