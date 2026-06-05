import type { DealStatus } from "@/generated/prisma/client";

// Serialisierbare Sicht eines Deals (Decimal → number) für Client-Komponenten.
export interface DealView {
  id: string;
  endCustomer: string;
  clientId: string | null;
  clientName: string | null;
  productName: string | null;
  dateISO: string;
  cashCollection: number;
  status: DealStatus;
  note: string | null;
  commissionPaid: boolean;
}
