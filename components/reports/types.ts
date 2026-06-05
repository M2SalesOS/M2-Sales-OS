export interface ReportSummary {
  id: string;
  type: "MID_MONTH" | "MONTH_END";
  typeLabel: string;
  periodLabel: string;
  generatedLabel: string;
  cashCollection: number;
  closingRate: number;
  showUpRate: number;
  openDealsCount: number;
  closedDealsCount: number;
  bottleneck: string | null;
  steuerprognose: number;
}
