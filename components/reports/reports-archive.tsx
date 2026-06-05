"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { generateReportNow } from "@/actions/reports";
import { ReportDetail } from "./report-detail";
import type { ReportSummary } from "./types";

export function ReportsArchive({ reports }: { reports: ReportSummary[] }) {
  const [pending, startTransition] = useTransition();

  const generate = (type: "MID_MONTH" | "MONTH_END") => {
    startTransition(async () => {
      const res = await generateReportNow(type);
      if (res.ok) toast.success("Report erzeugt");
      else toast.error(res.error);
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => generate("MID_MONTH")}
        >
          Monatsmitte jetzt erzeugen
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => generate("MONTH_END")}
        >
          Monatsabschluss jetzt erzeugen
        </Button>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Noch keine Reports.
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <Dialog key={r.id}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-accent/40"
                >
                  <span className="flex items-center gap-2.5">
                    <FileText className="size-4 text-primary" />
                    <span>
                      <span className="block text-sm font-medium">
                        {r.typeLabel}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {r.periodLabel}
                      </span>
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {r.generatedLabel}
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{r.typeLabel}</DialogTitle>
                  <DialogDescription>{r.periodLabel}</DialogDescription>
                </DialogHeader>
                <ReportDetail report={r} />
              </DialogContent>
            </Dialog>
          ))}
        </div>
      )}
    </div>
  );
}
