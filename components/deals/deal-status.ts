import type { DealStatus } from "@/generated/prisma/client";

export const STATUS_LABELS: Record<DealStatus, string> = {
  SIGNED: "Unterschrieben",
  FINANCING: "Finanzierungstermin",
  KLARNA: "Klarna",
  PAYPAL: "PayPal",
  CLOSED: "Geschlossen",
  CANCELED: "Storniert",
  UNCLEAR: "Unklar",
};

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "outline";

export const STATUS_VARIANTS: Record<DealStatus, BadgeVariant> = {
  SIGNED: "default",
  FINANCING: "warning",
  KLARNA: "outline",
  PAYPAL: "outline",
  CLOSED: "success",
  CANCELED: "danger",
  UNCLEAR: "outline",
};

// Im Status-Dropdown wählbar (Schließen läuft über den 2-Stufen-Flow).
export const OPEN_STATUSES: DealStatus[] = [
  "UNCLEAR",
  "SIGNED",
  "FINANCING",
  "KLARNA",
  "PAYPAL",
  "CANCELED",
];

export const ALL_STATUSES: DealStatus[] = [
  "UNCLEAR",
  "SIGNED",
  "FINANCING",
  "KLARNA",
  "PAYPAL",
  "CLOSED",
  "CANCELED",
];
