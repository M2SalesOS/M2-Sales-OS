import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { listClients } from "@/actions/clients";
import { periodRange, currentQuarter } from "@/lib/dates";
import { formatEUR } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DealDialog } from "@/components/deals/deal-dialog";
import { DealsList } from "@/components/deals/deals-list";
import type { DealView } from "@/components/deals/types";

export default async function DealsPage() {
  const quarter = periodRange("quarter");

  const [openRaw, closedRaw, clients] = await Promise.all([
    prisma.deal.findMany({
      where: { status: { notIn: ["CLOSED", "CANCELED"] } },
      include: { client: { select: { name: true } } },
      orderBy: { date: "desc" },
    }),
    prisma.deal.findMany({
      where: {
        status: "CLOSED",
        closedAt: { gte: quarter.start, lte: quarter.end },
      },
      include: { client: { select: { name: true } } },
      orderBy: { closedAt: "desc" },
    }),
    listClients(),
  ]);

  const toView = (d: (typeof openRaw)[number]): DealView => ({
    id: d.id,
    endCustomer: d.endCustomer,
    clientId: d.clientId,
    clientName: d.client?.name ?? null,
    productName: d.productName,
    dateISO: d.date.toISOString().slice(0, 10),
    cashCollection: Number(d.cashCollection),
    status: d.status,
    note: d.note,
    commissionPaid: d.commissionPaid,
  });

  const openDeals = openRaw.map(toView);
  const closedDeals = closedRaw.map(toView);

  const offenWert = openDeals.reduce((s, d) => s + d.cashCollection, 0);
  const geschlossenWert = closedDeals.reduce((s, d) => s + d.cashCollection, 0);

  const kpis = [
    { label: "Gesamtwert offen", value: formatEUR(offenWert) },
    {
      label: `Geschlossen Q${currentQuarter()}`,
      value: formatEUR(geschlossenWert),
    },
    { label: "Erwartete Cash Collection", value: formatEUR(offenWert) },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div className="flex items-center justify-end">
        <DealDialog clients={clients}>
          <Button>
            <Plus className="size-4" /> Deal erstellen
          </Button>
        </DealDialog>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <div className="text-xs text-muted-foreground">{k.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">
              {k.value}
            </div>
          </Card>
        ))}
      </div>

      <DealsList
        openDeals={openDeals}
        closedDeals={closedDeals}
        clients={clients}
      />
    </div>
  );
}
