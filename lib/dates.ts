import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
} from "date-fns";

export type Period = "day" | "week" | "month" | "quarter" | "year";

export const PERIODS: { value: Period; label: string }[] = [
  { value: "day", label: "Tag" },
  { value: "week", label: "Woche" },
  { value: "month", label: "Monat" },
  { value: "quarter", label: "Quartal" },
  { value: "year", label: "Jahr" },
];

export function parsePeriod(value?: string | null): Period {
  const valid: Period[] = ["day", "week", "month", "quarter", "year"];
  return valid.includes(value as Period) ? (value as Period) : "month";
}

export function periodRange(
  period: Period,
  ref: Date = new Date(),
): { start: Date; end: Date } {
  switch (period) {
    case "day":
      return { start: startOfDay(ref), end: endOfDay(ref) };
    case "week":
      return {
        start: startOfWeek(ref, { weekStartsOn: 1 }),
        end: endOfWeek(ref, { weekStartsOn: 1 }),
      };
    case "month":
      return { start: startOfMonth(ref), end: endOfMonth(ref) };
    case "quarter":
      return { start: startOfQuarter(ref), end: endOfQuarter(ref) };
    case "year":
      return { start: startOfYear(ref), end: endOfYear(ref) };
  }
}

// Date-only (UTC-Mitternacht) für PerformanceEntry.date (@db.Date).
// Single-User in einer Zeitzone — bewusste P0-Vereinfachung.
export function toDateOnly(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

export function dateOnlyFromISO(iso: string): Date {
  const [y, m, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, day ?? 1));
}

export function todayISO(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function currentQuarter(d: Date = new Date()): number {
  return Math.floor(d.getMonth() / 3) + 1;
}
