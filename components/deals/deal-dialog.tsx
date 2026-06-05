"use client";

import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ClientSelect } from "@/components/shared/client-select";
import { createDeal, updateDeal } from "@/actions/deals";
import type { ClientOption } from "@/actions/clients";
import type { DealView } from "./types";
import { ALL_STATUSES, STATUS_LABELS } from "./deal-status";
import { todayISO } from "@/lib/dates";
import type { DealStatus } from "@/generated/prisma/client";

export function DealDialog({
  clients,
  deal,
  children,
}: {
  clients: ClientOption[];
  deal?: DealView;
  children: ReactNode;
}) {
  const isEdit = Boolean(deal);
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState<string | null>(deal?.clientId ?? null);
  const [endCustomer, setEndCustomer] = useState(deal?.endCustomer ?? "");
  const [productName, setProductName] = useState(deal?.productName ?? "");
  const [date, setDate] = useState(deal?.dateISO ?? todayISO());
  const [cash, setCash] = useState(deal ? String(deal.cashCollection) : "");
  const [status, setStatus] = useState<DealStatus>(deal?.status ?? "UNCLEAR");
  const [note, setNote] = useState(deal?.note ?? "");
  const [pending, startTransition] = useTransition();

  const reset = () => {
    setClientId(null);
    setEndCustomer("");
    setProductName("");
    setDate(todayISO());
    setCash("");
    setStatus("UNCLEAR");
    setNote("");
  };

  const submit = () => {
    startTransition(async () => {
      const payload = {
        clientId,
        endCustomer,
        productName: productName.trim() || null,
        date,
        cashCollection: cash === "" ? 0 : Number(cash.replace(",", ".")),
        status,
        note: note.trim() || null,
      };
      const res =
        isEdit && deal
          ? await updateDeal(deal.id, payload)
          : await createDeal(payload);
      if (res.ok) {
        toast.success(isEdit ? "Deal aktualisiert" : "Deal erstellt");
        setOpen(false);
        if (!isEdit) reset();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Deal bearbeiten" : "Deal erstellen"}</DialogTitle>
          <DialogDescription>
            Status-Änderungen werden protokolliert (AuditLog).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Auftraggeber</Label>
              <ClientSelect value={clientId} onChange={setClientId} clients={clients} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="d-end">Endkunde</Label>
              <Input
                id="d-end"
                value={endCustomer}
                onChange={(e) => setEndCustomer(e.target.value)}
                placeholder="z.B. Max Mustermann"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="d-product">Produkt</Label>
              <Input
                id="d-product"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="optional"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="d-date">Datum</Label>
              <Input
                id="d-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="d-cash">Cash Collection (€)</Label>
              <Input
                id="d-cash"
                inputMode="decimal"
                value={cash}
                onChange={(e) =>
                  setCash(e.target.value.replace(/[^0-9.,]/g, ""))
                }
                placeholder="0"
                className="tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as DealStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="d-note">Notiz</Label>
            <Textarea
              id="d-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="optional"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" type="button" onClick={() => setOpen(false)}>
            Abbrechen
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={pending || endCustomer.trim().length === 0}
          >
            {pending ? "Speichert …" : isEdit ? "Speichern" : "Erstellen"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
