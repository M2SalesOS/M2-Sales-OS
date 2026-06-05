import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import {
  ThemeSection,
  ProfileForm,
  CompanyForm,
  TargetsForm,
  PinForm,
} from "@/components/settings/settings-forms";
import { ReportsArchive } from "@/components/reports/reports-archive";
import type { ReportSummary } from "@/components/reports/types";
import type { ReportData } from "@/lib/reports";

const TYPE_LABELS = {
  MID_MONTH: "Monatsmitte",
  MONTH_END: "Monatsabschluss",
} as const;

const df = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export default async function SettingsPage() {
  const [user, company, settings, reports] = await Promise.all([
    getCurrentUser(),
    prisma.company.findFirst(),
    prisma.userSettings.findFirst(),
    prisma.report.findMany({ orderBy: { generatedAt: "desc" }, take: 50 }),
  ]);

  const summaries: ReportSummary[] = reports.map((r) => {
    const d = r.data as unknown as ReportData;
    return {
      id: r.id,
      type: r.type,
      typeLabel: TYPE_LABELS[r.type],
      periodLabel: `${df.format(r.periodStart)} – ${df.format(r.periodEnd)}`,
      generatedLabel: df.format(r.generatedAt),
      cashCollection: d?.cashCollection ?? 0,
      closingRate: d?.closingRate ?? 0,
      showUpRate: d?.showUpRate ?? 0,
      openDealsCount: d?.openDealsCount ?? 0,
      closedDealsCount: d?.closedDealsCount ?? 0,
      bottleneck: d?.bottleneck?.label ?? null,
      steuerprognose: d?.steuerprognose ?? 0,
    };
  });

  return (
    <div className="space-y-4 p-4 md:p-6">
      <ThemeSection />
      <ProfileForm name={user?.name ?? ""} email={user?.email ?? ""} />
      <CompanyForm
        company={{
          name: company?.name ?? "M² Sales Consulting GmbH",
          address: company?.address ?? null,
          taxNumber: company?.taxNumber ?? null,
          vatId: company?.vatId ?? null,
          logoUrl: company?.logoUrl ?? null,
        }}
      />
      <TargetsForm
        cashTargetMonth={settings?.cashTargetMonth ?? 50000}
        cashTargetQuarter={settings?.cashTargetQuarter ?? 150000}
      />
      <PinForm />

      <Card className="p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold">Reports-Archiv</h2>
          <p className="text-xs text-muted-foreground">
            Automatisch am 01. + 15. erzeugt — historisch, nie überschrieben.
          </p>
        </div>
        <ReportsArchive reports={summaries} />
      </Card>
    </div>
  );
}
