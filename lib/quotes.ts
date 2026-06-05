// Tägliche Sprüche (P0: hardcoded, rotiert nach Tag im Jahr).
// Wird auch im Seed in die DailyQuote-Tabelle geschrieben (P1: dynamisch).

export const QUOTES: string[] = [
  "Track the numbers. Build the pipeline. Earn the Porsche.",
  "Discipline creates distance.",
  "Faith, focus, execution.",
  "Numbers expose the truth.",
  "Build in silence. Collect in public.",
  "Wer treu im Kleinen ist, wird über Großes gesetzt.",
  "The goal is not comfort. The goal is growth.",
  "Disziplin ist Freiheit.",
  "Execute before you feel ready.",
  "No excuses. Just results.",
  "Sei nicht beschäftigt. Sei produktiv.",
  "Wer sät mit Tränen, wird ernten mit Freuden.",
  "Hard days build strong people.",
  "Control what you can control.",
  "Show up. Every. Single. Day.",
];

export function getDailyQuote(date: Date = new Date()): string {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const today = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const dayOfYear = Math.floor((today - startOfYear) / 86_400_000);
  return QUOTES[dayOfYear % QUOTES.length];
}
