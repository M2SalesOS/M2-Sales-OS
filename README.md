# M² Sales OS

Internes Business Command Center der **M² Sales Consulting GmbH**.
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Prisma 7 · Supabase Postgres.

Mobile-First (iPhone, PWA-tauglich) + Desktop-optimiert. Dark Mode Standard.

---

## Setup

### 1. Supabase-Datenbank
Projekt auf [supabase.com](https://supabase.com) anlegen → **Settings → Database → Connection string**:

- **`DATABASE_URL`**: *Transaction Pooler* (Port `6543`, mit `?pgbouncer=true`) — für die App
- **`DIRECT_URL`**: *Session / Direct* (Port `5432`) — für Migrationen

Beide in `.env` eintragen (Vorlage: `.env.example`). `JWT_SECRET` und `CRON_SECRET` sind dort bereits generiert.

### 2. Abhängigkeiten
```bash
npm install
```
> Falls `EACCES` beim npm-Cache: `npm install --cache /tmp/npm-cache`

### 3. Datenbank-Schema + Seed
```bash
npm run db:push     # erstellt alle Tabellen in Supabase
npm run db:seed     # legt User, Company, Sprüche, Kategorien an
```
Der Seed gibt die **Login-PIN** aus (Default `112358`, via `SEED_PIN` überschreibbar).
PIN später unter **Einstellungen → PIN ändern** anpassen.

### 4. Starten
```bash
npm run dev
```
→ http://localhost:3000 — mit der PIN einloggen.

---

## Deployment (Vercel)

1. Repo zu Vercel verbinden.
2. Env-Variablen setzen: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CRON_SECRET`.
3. Deploy. `prisma generate` läuft automatisch (postinstall).
4. Reports-Cron (`01.` + `15.`, 06:00) ist über `vercel.json` konfiguriert.

---

## Befehle
| Befehl | Zweck |
|---|---|
| `npm run dev` | Dev-Server |
| `npm run build` | Production-Build |
| `npm run db:push` | Schema → DB (ohne Migrationshistorie) |
| `npm run db:migrate` | Migration mit Historie |
| `npm run db:seed` | Seed-Daten |
| `npm run db:studio` | Prisma Studio (DB-GUI) |

---

## Architektur (Kurz)

- **Auth**: 6-stellige PIN (bcrypt) → JWT in httpOnly-Cookie (8h), Lock nach 5 Fehlversuchen,
  Auto-Lock nach 30 Min Inaktivität. Grober Schutz in `proxy.ts`, autoritativ in `lib/auth.ts`.
- **DB**: Prisma 7 mit pg-Driver-Adapter (`lib/db.ts`), Client unter `generated/prisma`.
- **Module P0**: Dashboard, Performance, Deal Pipeline, Tasks, Reports, Einstellungen.
- **Kennzahlen**: `lib/calculations.ts` (Quoten, Bottleneck — regelbasiert).
- **Reports**: `lib/reports.ts` + Cron `app/api/cron/reports`, historisch in `Report` gespeichert.

P1/P2-Module (CRM, Brain, Kalender, Accounting, Database, Business Overview) sind als
Routen + Tabellen angelegt, aber noch Platzhalter.
