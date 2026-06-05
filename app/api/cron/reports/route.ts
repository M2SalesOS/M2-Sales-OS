import { NextResponse, type NextRequest } from "next/server";
import { generateReport, type ReportType } from "@/lib/reports";

// Vercel Cron: läuft am 01. + 15. (siehe vercel.json: "0 6 1,15 * *").
// Am Monatsanfang → Monatsabschluss (Vormonat), Mitte → Monatsmitte.

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    const provided =
      auth?.replace("Bearer ", "") ??
      request.nextUrl.searchParams.get("secret") ??
      "";
    if (provided !== secret) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  const now = new Date();
  const force = request.nextUrl.searchParams.get("type") as ReportType | null;
  const types: ReportType[] = force
    ? [force]
    : now.getDate() <= 7
      ? ["MONTH_END"]
      : ["MID_MONTH"];

  const generated = [];
  for (const t of types) {
    const report = await generateReport(t, now);
    generated.push({ id: report.id, type: report.type });
  }

  return NextResponse.json({ ok: true, generated });
}
