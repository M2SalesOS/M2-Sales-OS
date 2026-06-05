// Kennzahlen-Berechnungen für Performance / Funnel / Bottleneck.
// Regelbasiert (kein KI nötig für P0).

export interface FunnelTotals {
  anwahlen: number;
  gespraeche: number;
  unqualifiziert: number;
  terminiert: number;
  termineKalender: number;
  showUps: number;
  followUps: number;
  downsellings: number;
  closings: number;
}

export const EMPTY_TOTALS: FunnelTotals = {
  anwahlen: 0,
  gespraeche: 0,
  unqualifiziert: 0,
  terminiert: 0,
  termineKalender: 0,
  showUps: 0,
  followUps: 0,
  downsellings: 0,
  closings: 0,
};

export function sumTotals(entries: Partial<FunnelTotals>[]): FunnelTotals {
  return entries.reduce<FunnelTotals>(
    (acc, e) => ({
      anwahlen: acc.anwahlen + (e.anwahlen ?? 0),
      gespraeche: acc.gespraeche + (e.gespraeche ?? 0),
      unqualifiziert: acc.unqualifiziert + (e.unqualifiziert ?? 0),
      terminiert: acc.terminiert + (e.terminiert ?? 0),
      termineKalender: acc.termineKalender + (e.termineKalender ?? 0),
      showUps: acc.showUps + (e.showUps ?? 0),
      followUps: acc.followUps + (e.followUps ?? 0),
      downsellings: acc.downsellings + (e.downsellings ?? 0),
      closings: acc.closings + (e.closings ?? 0),
    }),
    { ...EMPTY_TOTALS },
  );
}

function ratio(num: number, den: number): number {
  return den > 0 ? num / den : 0;
}

export interface Quotas {
  gespraechsquote: number; // Gespräche / Anwahlen
  terminierungsquote: number; // Terminiert / Gespräche
  showUpRate: number; // ShowUps / Termine im Kalender
  closingrate: number; // Closings / ShowUps
}

export function computeQuotas(t: FunnelTotals): Quotas {
  return {
    gespraechsquote: ratio(t.gespraeche, t.anwahlen),
    terminierungsquote: ratio(t.terminiert, t.gespraeche),
    showUpRate: ratio(t.showUps, t.termineKalender),
    closingrate: ratio(t.closings, t.showUps),
  };
}

export type FunnelStage =
  | "gespraechsquote"
  | "terminierungsquote"
  | "showUpRate"
  | "closingrate";

export interface StageMeta {
  key: FunnelStage;
  label: string;
  target: number; // Zielquote
  numerator: keyof FunnelTotals;
  denominator: keyof FunnelTotals;
  explanation: string;
}

// Ziel-Benchmarks (P0, anpassbar). Bottleneck = größter relativer Rückstand zum Ziel.
export const STAGES: StageMeta[] = [
  {
    key: "gespraechsquote",
    label: "Gesprächsquote",
    target: 0.3,
    numerator: "gespraeche",
    denominator: "anwahlen",
    explanation: "Zu wenige Anwahlen werden zu Gesprächen — Erreichbarkeit & Skript prüfen.",
  },
  {
    key: "terminierungsquote",
    label: "Terminierungsquote",
    target: 0.3,
    numerator: "terminiert",
    denominator: "gespraeche",
    explanation: "Gespräche führen selten zu Terminen — Pitch & Qualifizierung schärfen.",
  },
  {
    key: "showUpRate",
    label: "Show-Up-Rate",
    target: 0.7,
    numerator: "showUps",
    denominator: "termineKalender",
    explanation: "Vereinbarte Termine erscheinen nicht — Erinnerungen & Verbindlichkeit erhöhen.",
  },
  {
    key: "closingrate",
    label: "Closingrate",
    target: 0.25,
    numerator: "closings",
    denominator: "showUps",
    explanation: "Show-Ups closen zu selten — Abschlussstärke & Angebot verbessern.",
  },
];

export type TrackStatus = "on" | "warn" | "off";

export function trackStatus(actual: number, target: number): TrackStatus {
  if (target <= 0) return "on";
  const r = actual / target;
  if (r >= 0.9) return "on";
  if (r >= 0.7) return "warn";
  return "off";
}

export interface Bottleneck {
  stage: FunnelStage;
  label: string;
  value: number;
  target: number;
  explanation: string;
}

export function computeBottleneck(t: FunnelTotals): Bottleneck | null {
  const quotas = computeQuotas(t);
  const withData = STAGES.filter((s) => (t[s.denominator] as number) > 0);
  if (withData.length === 0) return null;

  let worst: StageMeta | null = null;
  let worstShortfall = -Infinity;
  for (const s of withData) {
    const value = quotas[s.key];
    const shortfall = (s.target - value) / s.target; // relativer Rückstand
    if (shortfall > worstShortfall) {
      worstShortfall = shortfall;
      worst = s;
    }
  }
  if (!worst) return null;
  return {
    stage: worst.key,
    label: worst.label,
    value: quotas[worst.key],
    target: worst.target,
    explanation: worst.explanation,
  };
}
