# bict Monitor

Web dashboard for the bict heated garment. It shows live skin temperature for five body zones, heart rate, battery, connection and GPS, and it raises alerts that staff can acknowledge.

> **Safety:** the data is simulated and the alert thresholds in `src/lib/thresholds.ts` are placeholders. Health professionals must validate them before any real use.

## Stack

- **Next.js 16** (App Router, Server Actions) with TypeScript
- **PostgreSQL** with **Drizzle ORM** (schema and migrations)
- **Tailwind CSS 4**, **Recharts**, **lucide-react**
- Auth: bcrypt password hashes and a signed JWT session cookie (`jose`), checked in `src/proxy.ts`
- **Zod** for input validation

## Getting started

Requirements: Node 20+ and a PostgreSQL 14+ database.

```bash
npm install
cp .env.example .env.local     # then set DATABASE_URL and AUTH_SECRET
npm run setup                  # runs the migrations and creates the demo user
npm run dev                    # http://localhost:3000
```

The landing page is at `/`, and the dashboard at `/dashboard` after you sign in.

Demo login: `staff@bict.local` / `bict1234`

While the server runs, a built-in simulator (`src/lib/simulator.ts`, started from `src/instrumentation.ts`) writes a garment reading to Postgres every 2 seconds and opens or clears alerts. Set `SIMULATOR=off` to turn it off once real devices send data.

## Project layout

```
src/
  app/
    page.tsx          public landing page with phone mockups
    (app)/            signed-in pages: dashboard, zones/[id], alerts, history, settings
    login/            sign-in page
    api/live          latest snapshot, recent series and open alerts (polled every 2 s)
    api/history       readings for a time range
    actions.ts        server actions: login, logout, acknowledge alert, GPS toggle
  components/landing/  phone frame and the app screens shown in it
  db/                 Drizzle schema and client
  lib/                types, alert rules, thresholds, simulator, session
  proxy.ts            redirects signed-out users to /login
drizzle/              SQL migrations
scripts/seed.ts       demo user and default settings
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run db:generate` | Create a migration after you change `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Create the demo user |
| `npm run typecheck` / `npm run lint` | Run the checks |

## Connecting a module

1. Sign in and open **Devices**.
2. Enter a name and the module's serial number, then choose **Create key code**.
3. Enter the key code (for example `BICT-7KQ4-M2XP-9VHD-R3TW`) and the server address in the module's setup. The key code is shown only once; only its SHA-256 hash is stored.

The module sends each reading as JSON:

```http
POST /api/ingest
Authorization: Bearer BICT-7KQ4-M2XP-9VHD-R3TW
Content-Type: application/json

{
  "zones": [{ "id": "Z1", "skinTempC": 36.6, "heating": "off", "sensor": "ok" }],
  "bpm": 142,
  "signalQuality": "good",
  "batteryPct": 88,
  "gps": { "lat": 6.1365, "lon": 1.2255, "accuracyM": 12 }
}
```

Answers: `201` stored, `401` missing or unknown key code, `422` reading not valid. The module shows as **Connected** on the Devices page for 30 seconds after each reading.
