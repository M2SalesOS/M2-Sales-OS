"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { changeDealStatus } from "@/actions/deals";
import { formatEUR, formatDateDE } from "@/lib/utils";
import type { ClientOption } from "@/actions/clients";
import type { DealView } from "./types";
import { STATUS_LABELS, STATUS_VARIANTS, OPEN_STATUSES } from "./deal-status";
import { DealDialog } from "./deal-dialog";
import { CloseDealDialog } from "./close-deal-dialog";

export function DealsList({
  openDeals,
  closedDeals,
  clients,
}: {
  openDeals: DealView[];
  closedDeals: DealView[];
  clients: ClientOption[];
}) {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-sm font-semibold">
          Offene Deals{" "}
          <span className="text-muted-foreground">({openDeals.length})</span>
        </h2>
        {openDeals.length === 0 ? (
          <Empty text="Keine offenen Deals." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {openDeals.map((d) => (
              <OpenDealCard key={d.id} deal={d} clients={clients} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold">
          Geschlossen — laufendes Quartal{" "}
          <span className="text-muted-foreground">({closedDeals.length})</span>
        </h2>
        {closedDeals.length === 0 ? (
          <Empty text="Noch nichts geschlossen in diesem Quartal." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {closedDeals.map((d) => (
              <ClosedDealCard key={d.id} deal={d} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function OpenDealCard({
  deal,
  clients,
}: {
  deal: DealView;
  clients: ClientOption[];
}) {
  const [pending, startTransition] = useTransition();

  const onStatus = (v: string) => {
    startTransition(async () => {
      const res = await changeDealStatus(deal.id, v);
      if (res.ok) toast.success("Status aktualisiert");
      else toast.error(res.error);
    });
  };

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium">{deal.endCustomer}</div>
          <div className="truncate text-xs text-muted-foreground">
            {deal.clientName ?? "Ohne Auftraggeber"}
            {deal.productName ? ` · ${deal.productName}` : ""}
          </div>
        </div>
        <Badge variant={STATUS_VARIANTS[deal.status]}>
          {STATUS_LABELS[deal.status]}
        </Badge>
      </div>

      <div className="mt-3 text-2xl font-semibold tabular-nums">
        {formatEUR(deal.cashCollection)}
      </div>
      <div className="text-xs text-muted-foreground">
        {formatDateDE(deal.dateISO)}
      </div>
      {deal.note && (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
          {deal.note}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2">
        <Select
          value={deal.status}
          onValueChange={onStatus}
          disabled={pending}
        >
          <SelectTrigger className="h-9 flex-1">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {OPEN_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DealDialog clients={clients} deal={deal}>
          <Button variant="outline" size="icon" className="size-9" aria-label="Bearbeiten">
            <Pencil className="size-4" />
          </Button>
        </DealDialog>
        <CloseDealDialog deal={deal}>
          <Button size="sm" className="h-9">
            <CheckCircle2 className="size-4" /> Schließen
          </Button>
        </CloseDealDialog>
      </div>
    </Card>
  );
}

function ClosedDealCard({ deal }: { deal: DealView }) {
  return (
    <Card className="p-4 opacity-90">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium">{deal.endCustomer}</div>
          <div className="truncate text-xs text-muted-foreground">
            {deal.clientName ?? "Ohne Auftraggeber"}
          </div>
        </div>
        <Badge variant="success">
          <CheckCircle2 className="size-3" /> Geschlossen
        </Badge>
      </div>
      <div className="mt-3 text-2xl font-semibold tabular-nums text-success">
        {formatEUR(deal.cashCollection)}
      </div>
      <div className="text-xs text-muted-foreground">
        {formatDateDE(deal.dateISO)}
        {deal.commissionPaid ? " · Provision bestätigt" : ""}
      </div>
    </Card>
  );
}
