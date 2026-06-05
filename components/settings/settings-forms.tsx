"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  updateProfile,
  updateCompany,
  changePin,
  updateTargets,
} from "@/actions/settings";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </Card>
  );
}

export function ThemeSection() {
  return (
    <Section title="Darstellung" description="Hell- oder Dunkelmodus.">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Theme wechseln</span>
        <ThemeToggle />
      </div>
    </Section>
  );
}

export function ProfileForm({
  name: initialName,
  email: initialEmail,
}: {
  name: string;
  email: string;
}) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const res = await updateProfile(name, email);
      if (res.ok) toast.success("Profil gespeichert");
      else toast.error(res.error);
    });

  return (
    <Section title="Profil">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="s-name">Name</Label>
          <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="s-email">E-Mail</Label>
          <Input
            id="s-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={save} disabled={pending}>
          {pending ? "Speichert …" : "Speichern"}
        </Button>
      </div>
    </Section>
  );
}

export function CompanyForm({
  company,
}: {
  company: {
    name: string;
    address: string | null;
    taxNumber: string | null;
    vatId: string | null;
    logoUrl: string | null;
  };
}) {
  const [name, setName] = useState(company.name);
  const [address, setAddress] = useState(company.address ?? "");
  const [taxNumber, setTaxNumber] = useState(company.taxNumber ?? "");
  const [vatId, setVatId] = useState(company.vatId ?? "");
  const [logoUrl, setLogoUrl] = useState(company.logoUrl ?? "");
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const res = await updateCompany({ name, address, taxNumber, vatId, logoUrl });
      if (res.ok) toast.success("Unternehmensdaten gespeichert");
      else toast.error(res.error);
    });

  return (
    <Section
      title="Unternehmensdaten"
      description="Logo-Upload (Datei) kommt mit Supabase Storage in P1 — vorerst Logo-URL."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="c-name">Firma</Label>
          <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="c-address">Adresse</Label>
          <Input
            id="c-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-tax">Steuernummer</Label>
          <Input
            id="c-tax"
            value={taxNumber}
            onChange={(e) => setTaxNumber(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-vat">USt-ID</Label>
          <Input id="c-vat" value={vatId} onChange={(e) => setVatId(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="c-logo">Logo-URL</Label>
          <Input
            id="c-logo"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://…"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={save} disabled={pending}>
          {pending ? "Speichert …" : "Speichern"}
        </Button>
      </div>
    </Section>
  );
}

export function TargetsForm({
  cashTargetMonth,
  cashTargetQuarter,
}: {
  cashTargetMonth: number;
  cashTargetQuarter: number;
}) {
  const [month, setMonth] = useState(String(cashTargetMonth));
  const [quarter, setQuarter] = useState(String(cashTargetQuarter));
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const res = await updateTargets(
        Number(month || 0),
        Number(quarter || 0),
      );
      if (res.ok) toast.success("Ziele gespeichert");
      else toast.error(res.error);
    });

  return (
    <Section
      title="Cash-Collection-Ziele"
      description="Basis für den Ring auf dem Dashboard."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="t-month">Ziel / Monat (€)</Label>
          <Input
            id="t-month"
            inputMode="numeric"
            value={month}
            onChange={(e) => setMonth(e.target.value.replace(/[^0-9]/g, ""))}
            className="tabular-nums"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="t-quarter">Ziel / Quartal (€)</Label>
          <Input
            id="t-quarter"
            inputMode="numeric"
            value={quarter}
            onChange={(e) => setQuarter(e.target.value.replace(/[^0-9]/g, ""))}
            className="tabular-nums"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={save} disabled={pending}>
          {pending ? "Speichert …" : "Speichern"}
        </Button>
      </div>
    </Section>
  );
}

export function PinForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, startTransition] = useTransition();

  const clean = (v: string) => v.replace(/[^0-9]/g, "").slice(0, 6);

  const save = () => {
    if (next.length !== 6) {
      toast.error("Neuer PIN muss 6 Ziffern haben.");
      return;
    }
    if (next !== confirm) {
      toast.error("PINs stimmen nicht überein.");
      return;
    }
    startTransition(async () => {
      const res = await changePin(current, next);
      if (res.ok) {
        toast.success("PIN geändert");
        setCurrent("");
        setNext("");
        setConfirm("");
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Section title="PIN ändern">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="p-cur">Aktueller PIN</Label>
          <Input
            id="p-cur"
            type="password"
            inputMode="numeric"
            value={current}
            onChange={(e) => setCurrent(clean(e.target.value))}
            className="tabular-nums tracking-widest"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-new">Neuer PIN</Label>
          <Input
            id="p-new"
            type="password"
            inputMode="numeric"
            value={next}
            onChange={(e) => setNext(clean(e.target.value))}
            className="tabular-nums tracking-widest"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-conf">Bestätigen</Label>
          <Input
            id="p-conf"
            type="password"
            inputMode="numeric"
            value={confirm}
            onChange={(e) => setConfirm(clean(e.target.value))}
            className="tabular-nums tracking-widest"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={save} disabled={pending}>
          {pending ? "Ändert …" : "PIN ändern"}
        </Button>
      </div>
    </Section>
  );
}
