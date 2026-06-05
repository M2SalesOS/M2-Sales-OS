"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClientSelect } from "@/components/shared/client-select";
import { savePerformance } from "@/actions/performance";
import type { ClientOption } from "@/actions/clients";
import { todayISO } from "@/lib/dates";

const SETTING_FIELDS = [
  ["anwahlen", "Anwahlen"],
  ["gespraeche", "Gespräche"],
  ["unqualifiziert", "Unqualifiziert"],
  ["terminiert", "Terminiert"],
] as const;

const CLOSING_FIELDS = [
  ["termineKalender", "Termine im Kalender"],
  ["showUps", "ShowUps"],
  ["followUps", "Follow-Ups"],
  ["downsellings", "Downsellings"],
  ["closings", "Closings"],
] as const;

type FieldKey =
  | (typeof SETTING_FIELDS)[number][0]
  | (typeof CLOSING_FIELDS)[number][0];

const ALL_KEYS: FieldKey[] = [
  ...SETTING_FIELDS.map(([k]) => k),
  ...CLOSING_FIELDS.map(([k]) => k),
];

export function PerformanceEntryDialog({
  clients,
}: {
  clients: ClientOption[];
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayISO());
  const [clientId, setClientId] = useState<string | null>(null);
  const [values, setValues] = useState<Record<FieldKey, string>>(
    () =>
      Object.fromEntries(ALL_KEYS.map((k) => [k, ""])) as Record<
        FieldKey,
        string
      >,
  );
  const [pending, startTransition] = useTransition();

  const setVal = (k: FieldKey, v: string) =>
    setValues((s) => ({ ...s, [k]: v.replace(/[^0-9]/g, "") }));

  const n = (k: FieldKey) => (values[k] === "" ? 0 : Number(values[k]));

  const save = () => {
    startTransition(async () => {
      const res = await savePerformance({
        date,
        clientId,
        anwahlen: n("anwahlen"),
        gespraeche: n("gespraeche"),
        unqualifiziert: n("unqualifiziert"),
        terminiert: n("terminiert"),
        termineKalender: n("termineKalender"),
        showUps: n("showUps"),
        followUps: n("followUps"),
        downsellings: n("downsellings"),
        closings: n("closings"),
      });
      if (res.ok) {
        toast.success("Zahlen gespeichert");
        setOpen(false);
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> Zahlen eintragen
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Zahlen eintragen</DialogTitle>
          <DialogDescription>
            Setting & Closing für einen Tag. Bestehende Zahlen werden
            überschrieben.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="pe-date">Datum</Label>
            <Input
              id="pe-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Auftraggeber</Label>
            <ClientSelect
              value={clientId}
              onChange={setClientId}
              clients={clients}
            />
          </div>
        </div>

        <Tabs defaultValue="setting">
          <TabsList>
            <TabsTrigger value="setting">Setting</TabsTrigger>
            <TabsTrigger value="closing">Closing</TabsTrigger>
          </TabsList>
          <TabsContent value="setting">
            <div className="grid grid-cols-2 gap-3">
              {SETTING_FIELDS.map(([k, label]) => (
                <NumberField
                  key={k}
                  label={label}
                  value={values[k]}
                  onChange={(v) => setVal(k, v)}
                />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="closing">
            <div className="grid grid-cols-2 gap-3">
              {CLOSING_FIELDS.map(([k, label]) => (
                <NumberField
                  key={k}
                  label={label}
                  value={values[k]}
                  onChange={(v) => setVal(k, v)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" type="button" onClick={() => setOpen(false)}>
            Abbrechen
          </Button>
          <Button type="button" onClick={save} disabled={pending}>
            {pending ? "Speichert …" : "Speichern"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        placeholder="0"
        className="tabular-nums"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
