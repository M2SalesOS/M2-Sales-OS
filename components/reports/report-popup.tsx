"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { markReportSeen } from "@/actions/reports";
import { ReportDetail } from "./report-detail";
import type { ReportSummary } from "./types";

export function ReportPopup({ report }: { report: ReportSummary | null }) {
  const [open, setOpen] = useState(true);
  if (!report) return null;

  const close = () => {
    setOpen(false);
    void markReportSeen(report.id);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Neuer Report: {report.typeLabel}</DialogTitle>
          <DialogDescription>{report.periodLabel}</DialogDescription>
        </DialogHeader>
        <ReportDetail report={report} />
        <DialogFooter>
          <Button onClick={close}>Verstanden</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
