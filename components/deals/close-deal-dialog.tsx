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
import { Button } from "@/components/ui/button";
import { closeDeal } from "@/actions/deals";
import type { DealView } from "./types";
import { formatEUR } from "@/lib/utils";

export function CloseDealDialog({
  deal,
  children,
}: {
  deal: DealView;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [pending, startTransition] = useTransition();

  const confirm = () => {
    startTransition(async () => {
      const res = await closeDeal(deal.id);
      if (res.ok) {
        toast.success("Deal geschlossen");
        setOpen(false);
        setStep(1);
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setStep(1);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        {step === 1 ? (
          <>
            <DialogHeader>
              <DialogTitle>Deal wirklich schließen?</DialogTitle>
              <DialogDescription>
                Das beeinflusst Cash Collection + Reports. <br />
                <span className="font-medium text-foreground">
                  {deal.endCustomer} — {formatEUR(deal.cashCollection)}
                </span>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                Abbrechen
              </Button>
              <Button type="button" onClick={() => setStep(2)}>
                Weiter
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Provision angekommen bestätigen</DialogTitle>
              <DialogDescription>
                Bestätige, dass die Provision eingegangen ist. Danach gilt der
                Deal als geschlossen.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setStep(1)}>
                Zurück
              </Button>
              <Button type="button" onClick={confirm} disabled={pending}>
                {pending ? "Schließe …" : "Bestätigen & schließen"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
