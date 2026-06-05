"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient, type ClientOption } from "@/actions/clients";

const NONE = "__none";
const NEW = "__new";

export function ClientSelect({
  value,
  onChange,
  clients: initial,
  allowNone = true,
  placeholder = "Auftraggeber wählen",
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  clients: ClientOption[];
  allowNone?: boolean;
  placeholder?: string;
}) {
  const [clients, setClients] = useState<ClientOption[]>(initial);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (v: string) => {
    if (v === NEW) {
      setAdding(true);
      return;
    }
    onChange(v === NONE ? null : v);
  };

  const add = async () => {
    setSaving(true);
    const res = await createClient(name);
    setSaving(false);
    if (res.ok) {
      setClients((c) =>
        [...c, res.client].sort((a, b) => a.name.localeCompare(b.name)),
      );
      onChange(res.client.id);
      setAdding(false);
      setName("");
      toast.success("Auftraggeber angelegt");
    } else {
      toast.error(res.error);
    }
  };

  return (
    <>
      <Select
        value={value ?? (allowNone ? NONE : undefined)}
        onValueChange={handleChange}
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {allowNone && <SelectItem value={NONE}>Ohne Auftraggeber</SelectItem>}
          {clients.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
          <SelectItem value={NEW}>
            <span className="flex items-center gap-2 text-primary">
              <Plus className="size-3.5" /> Neuer Auftraggeber
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Neuer Auftraggeber</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="client-name">Name</Label>
            <Input
              id="client-name"
              value={name}
              autoFocus
              placeholder="z.B. ACME GmbH"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim().length >= 2) add();
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setAdding(false)}>
              Abbrechen
            </Button>
            <Button
              type="button"
              onClick={add}
              disabled={saving || name.trim().length < 2}
            >
              {saving ? "Speichert …" : "Anlegen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
