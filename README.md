<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo-dark.png">
    <img src="docs/brand/logo-light.png" alt="Bict" width="300">
  </picture>
</p>

<hr>

<p align="center">
  <img src="https://img.shields.io/badge/next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/react-19-149eca?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/typescript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/database-PostgreSQL%20%2B%20Drizzle-1e56e0?logo=postgresql&logoColor=white" alt="PostgreSQL and Drizzle">
  <img src="https://img.shields.io/badge/runs%20on-web%20%C2%B7%20phone%20%C2%B7%20tablet-c6e86b" alt="Runs on web, phone and tablet">
  <img src="https://img.shields.io/badge/status-prototype%2C%20simulated%20data-f29d35" alt="Prototype with simulated data">
</p>

<h3 align="center">The heated garment that keeps every body zone in range. Live on any screen.</h3>

<p align="center">
  <img src="docs/screenshots/banner.jpg" alt="Bict on a laptop and two phones: live monitoring dashboard with the 3D body map, and the alerts list">
</p>

Bict Monitor is the web dashboard for the Bict heated garment. It shows live skin temperature for five body zones on a 3D body map, with heart rate, battery, connection and GPS, and it raises alerts that staff can acknowledge. Garment modules connect with a key code.

> **Safety:** the data is simulated and the alert thresholds in `src/lib/thresholds.ts` are placeholders. Health professionals must validate them before any real use.

## Features

- **Live monitoring:** heart rate, average skin temperature, zones in range and battery, updated every 2 seconds
- **3D body map:** a hologram body you can turn, with each zone coloured by its temperature
- **Alerts:** prioritised, with acknowledgement that records who handled it
- **Map:** the wearer's GPS track on a street map
- **History:** per-zone summaries, charts, an event timeline and CSV export
- **Devices:** connect a garment module with a one-time key code
- **Profile:** change name, email and password

![Live monitoring dashboard](docs/screenshots/dashboard.png)

## How the project fits together

Three parts talk to each other. The **front-end** is what staff see in the
browser. The **back-end** receives readings, stores them and decides when to
raise an alert. The **garment module** is the hardware in the clothing.

```
   ┌─────────────────────────────┐
   │       GARMENT MODULE        │   the hardware in the clothing
   │   ESP32 + skin sensors      │   code in  firmware/
   └─────────────────────────────┘
                 │
                 │  one reading every 2 s
                 │  POST /api/ingest   ·   Authorization: Bearer <key code>
                 ▼
   ┌─────────────────────────────┐
   │          BACK-END           │   runs on the server only
   │   API routes, alert rules   │   code in  src/app/api/, src/lib/, src/db/
   │   PostgreSQL via Drizzle    │
   └─────────────────────────────┘
                 ▲
                 │  the browser asks every 2 s  →  GET /api/live
                 │  the browser sends actions   →  sign in, acknowledge alert
                 ▼
   ┌─────────────────────────────┐
   │         FRONT-END           │   runs in the browser
   │   Pages, 3D body map, maps  │   code in  src/app/**/page.tsx, src/components/
   │   charts, forms             │
   └─────────────────────────────┘
```

Front-end and back-end are one Next.js project, which is why they share the
`src/` folder. The two sections below say exactly which files belong to which.

---

# Front-end

What a person sees and clicks. Runs in the browser.

**Built with:** React 19 · TypeScript · Tailwind CSS 4 · three.js (3D body map) ·
Leaflet (maps) · Recharts (charts) · lucide-react (icons)

### Pages

| Page | Address | What it shows |
| --- | --- | --- |
| Landing | `/` | Public page with phone mockups |
| Sign in | `/login` | Staff sign-in |
| Live | `/dashboard` | Heart rate, temperature, battery, 3D body map, open alerts, mini map |
| Zone | `/zones/Z1`…`Z5` | One zone in detail, with its chart |
| Alerts | `/alerts` | Every alert, with an Acknowledge button |
| Map | `/map` | The wearer's GPS track on a street map |
| History | `/history` | Per-zone summaries, charts, event timeline, CSV export |
| Devices | `/devices` | Connect a garment module, create key codes |
| Profile | `/profile` | Change name, email and password |
| Settings | `/settings` | Account, GPS switch, alert thresholds |

### Files

```
src/app/
  page.tsx                public landing page
  login/page.tsx          sign-in page and its form
  (app)/layout.tsx        sidebar shell for every signed-in page
  (app)/dashboard/        Live page
  (app)/zones/[id]/       one zone in detail
  (app)/alerts/           alert list and the Acknowledge button
  (app)/map/              full-page GPS map
  (app)/history/          charts, summary table, CSV export button
  (app)/devices/          module list and the key-code dialog
  (app)/profile/          name, email and password forms
  (app)/settings/         account and GPS switch
  globals.css             colours, fonts and shared styles

src/components/
  body3d/                 the 3D hologram body map (three.js)
    body-geometry.ts        builds the human shape
    body-scene.tsx          draws it, colours each zone, handles turning
  map/                    Leaflet map and the live mini map
  landing/                phone frame and the screens shown inside it
  charts.tsx              heart-rate and temperature charts
  nav.tsx, ui.tsx         sidebar menu and shared pieces
  use-live.ts             asks the back-end for new data every 2 s
  zone-list.tsx, zone-tile.tsx, sparkline.tsx, brand.tsx
```

---

# Back-end

What stores the data and decides when to raise an alert. Runs on the server
only; the browser never sees this code.

**Built with:** Next.js 16 (route handlers and server actions) · PostgreSQL ·
Drizzle ORM · Zod (checks every input) · bcrypt and `jose` (sign-in)

### API endpoints

| Method | Endpoint | Who calls it | What it does |
| --- | --- | --- | --- |
| `POST` | `/api/ingest` | **The garment module** | Stores a reading, opens or clears alerts. Authenticated by key code |
| `GET` | `/api/live` | The browser, every 2 s | Latest reading, recent series and open alerts |
| `GET` | `/api/track` | The Map page | GPS track for the last N minutes |
| `GET` | `/api/history` | The History page | Summary and series for a time range |
| `GET` | `/api/history/export` | Export button | The same data as a CSV file |

Everything except `/api/ingest` needs a signed-in session.

### Server actions

Called straight from the forms, no endpoint needed.

| Action | File | What it does |
| --- | --- | --- |
| `login`, `logout` | `src/app/actions.ts` | Checks the password, sets the session cookie |
| `acknowledgeAlert` | `src/app/actions.ts` | Records who handled an alert |
| `setGpsEnabled` | `src/app/actions.ts` | Turns GPS recording on or off |
| `updateProfile`, `changePassword` | `src/app/actions.ts` | Account changes |
| `addDevice`, `regenerateKey`, `removeDevice` | `src/app/(app)/devices/actions.ts` | Manages garment modules and their key codes |

### Database tables

| Table | Holds |
| --- | --- |
| `users` | Staff accounts: name, email, bcrypt password hash, dates |
| `devices` | Garment modules: name, serial, **hash** of the key code, last seen |
| `readings` | One row per reading: five zones, heart rate, battery, GPS |
| `alerts` | Raised, acknowledged and cleared alerts, with priority and source |
| `settings` | App settings, currently the GPS switch |

### Files

```
src/app/api/            the five endpoints above
src/app/actions.ts      server actions for the forms
src/app/(app)/devices/actions.ts

src/lib/
  rules.ts              which readings raise which alert
  thresholds.ts         the temperature, heart-rate and battery limits
  ingest.ts             saves a reading, then opens or clears alerts
  queries.ts            reads for the dashboard, map, history and CSV
  device-keys.ts        creates and hashes module key codes
  session.ts            signs and checks the session cookie
  auth.ts               "who is signed in", guards for pages and endpoints
  rate-limit.ts         caps sign-in attempts and module requests
  simulator.ts          fake garment, for development
  types.ts, status.ts   shared shapes and colour rules

src/db/schema.ts        the five tables above (Drizzle)
src/db/index.ts         database connection
src/proxy.ts            sends signed-out visitors to /login
src/instrumentation.ts  starts the simulator when the server boots
drizzle/                SQL migrations
scripts/seed.ts         creates the demo user
```

---

# The garment module

The hardware in the clothing, and the firmware it runs.

```
firmware/
  bict-module/bict-module.ino   ESP32 sketch: reads the sensors, posts every 2 s
  README.md                     register, flash and wire a module
```

See **[firmware/README.md](firmware/README.md)** for the full steps, the
accepted value ranges and which reading raises which alert.

---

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

`AUTH_SECRET` must be at least 32 characters. The app refuses to start without
it, so a session cookie can never be signed with a guessable key.

While the server runs, a built-in simulator writes a garment reading every
2 seconds so the dashboard has something to show. Turn it off once a real
module is sending data:

```bash
SIMULATOR=off npm run dev -- -H 0.0.0.0 -p 3000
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

## Security

Reviewed, with the findings and fixes written up in
**[docs/security/](docs/security/)** (English and French, before and after).

Session cookies are signed and `httpOnly`; passwords are bcrypt hashes; module
key codes are stored only as a SHA-256 hash and shown once; every input is
checked with Zod; sign-in and the module endpoint are rate limited; and every
response carries a strict set of security headers.
