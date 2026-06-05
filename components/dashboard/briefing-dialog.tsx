"use client";

import { useEffect, useState } from "react";
import { Phone, MessageSquare, CalendarCheck, Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export interface BriefingData {
  anwahlen: number;
  gespraeche: number;
  terminiert: number;
  closings: number;
  bottleneck: string | null;
  topTask: string | null;
}

export function BriefingDialog({ data }: { data: BriefingData }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("m2_briefing_seen")) return;
    sessionStorage.setItem("m2_briefing_seen", "1");
    setOpen(true);
    const t = setTimeout(() => setOpen(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const stats = [
    { icon: Phone, label: "Anwahlen", value: data.anwahlen },
    { icon: MessageSquare, label: "Gespräche", value: data.gespraeche },
    { icon: CalendarCheck, label: "Terminiert", value: data.terminiert },
    { icon: Trophy, label: "Closings", value: data.closings },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Tages-Briefing</DialogTitle>
          <DialogDescription>Dein Start in den Tag.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card/50 p-2"
            >
              <s.icon className="size-4 text-primary" />
              <span className="text-lg font-semibold tabular-nums">
                {s.value}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm">
          <div className="rounded-lg border border-border p-3">
            <div className="text-xs text-muted-foreground">Aktueller Bottleneck</div>
            <div className="font-medium">{data.bottleneck ?? "Keine Daten"}</div>
          </div>
          <div className="rounded-lg border border-border p-3">
            <div className="text-xs text-muted-foreground">
              Wichtigste Aufgabe heute
            </div>
            <div className="font-medium">{data.topTask ?? "Nichts geplant"}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
