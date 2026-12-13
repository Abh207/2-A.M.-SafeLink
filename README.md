# P22 — 2 A.M. SafeLink: Zero-Friction Late-Night Campus Hostel Emergency Response System

A responsive full-stack web application implementing **2 A.M. SafeLink (Project P22)** for Lovely Professional University (INT335 Design Thinking, Team P22).

> **Important Safety & Simulation Notice:**
> Per `FinalReport.pdf`, this prototype runs in **Simulation Mode (`SAFELINK_SIMULATION_MODE=true`)**. It is **not** connected to a live campus emergency line, official LPU helpline numbers, or live GPS dispatch. All SOS submissions, responder notifications, ETAs (`03:45`), and phone numbers are clearly labelled simulation records/placeholders until explicitly verified and authorized by campus administration.

---

## Core Capabilities Implemented

1. **Zero-Auth 6-Screen Emergency Workflow (`/e/:token`, `/emergency`)**
   - **Screen 01 — Room QR Entry & Offline Call:** Clickable Room QR card (`BH-6 • Wing B • Room 214`, resolving `ISS-01`), real QR code generation, zero-login access, and a persistent **Direct Call 24/7 Campus Control (Works Offline)** `tel:` fallback.
   - **Screen 02 — 1-Tap Emergency Triage:** 4 numbered cards (*High Fever / Dizziness*, *Severe Pain / Injury*, *Safety / Security Threat*, *Acute Distress / Other Help* per `ISS-04`), non-punitive **"No-Questioning First"** assurance, optional **Notify Roommate / Floor Peer Volunteer** toggle, and idempotency-key duplicate SOS prevention.
   - **Screen 03 — Location Verification & Route:** Auto-locks **`Gate 2 → Staircase B (East Entrance)`** (`ISS-02`), renders an illustrated dark-mode simulated campus route map, and records simultaneous simulated dispatch to Night Guard, Hostel Warden, and Uni-Health Centre.
   - **Screen 04 — Help Is On The Way:** Live ticking **`03:45`** simulated ETA countdown persisted via `etaTargetAt`, assigned responder card, direct call link, and dispatch timeline.
   - **Screen 05 — Floor-Level First-Aid Guide:** Displays **`Floor 2 Corridor (Next to Staircase B)`**, **`Exit Wing B → Turn Left (10 m beside Staircase B)`**, and **`Seal Verified`** kit audit modal (`ISS-03`), plus numbered swipeable/tappable medically conservative guidance steps and stabilization progress indicator.
   - **Screen 06 — Responder Arrival & Handover:** Generates a single-entry receipt (**`#SL-204`** onward), 1-tap support check-in, optional note, and transaction-locked duplicate receipt prevention.
2. **Campus Touch Entry Dashboard (`/`)**
   - Inspired by the reference Figma entry panel (*Today's Timetable*, *Your Dost*, *Campus Quick Tiles* with prominent **2 A.M. SafeLink SOS** tile, and quick access to Door QR Card & role portals).
3. **Printable Glow-in-the-Dark Door Card (`/door-card/:token`)**
   - Print-ready room card with pre-encoded QR URL, locked gate/staircase route, floor kit directions, and offline helpline.
4. **Role-Based Portals & Authentication**
   - **Student Portal (`/portal/student`):** Optional registration/sign-in for room preferences and personal incident receipts (never blocks emergency SOS).
   - **Responder Portal (`/portal/responder`):** Protected queue for Night Guards, Wardens, and Medical Staff (`RESPONDER`/`ADMIN`) to acknowledge, assign, update lifecycle status, filter/search, and verify Floor First-Aid Kit seals.
   - **Admin Portal (`/portal/admin`):** Protected CRUD for Hostel Rooms & QR rotation, Emergency Contacts (`isVerified` / `isSimulationOnly`), User/Responder Role assignments, and Audit Logs.
5. **Offline Fallback & Static-Shell Service Worker**
   - `client/public/sw.js` caches only static shell resources (never incident PII or API responses), detects offline state honestly without faking delivery, and keeps the offline `tel:` fallback accessible.

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS, React Router v7, Lucide React, `qrcode`
- **Backend:** Node.js, Express, TypeScript, Zod, `bcryptjs`, `helmet`, `express-rate-limit`, `cookie-parser`
- **Database & ORM:** Prisma ORM (`@prisma/client`) — SQLite (`server/prisma/dev.db`) for zero-config local execution, with synchronized PostgreSQL schema (`server/prisma/schema.postgresql.prisma`) for production
- **Testing:** Vitest, Supertest (API + DB integration), React Testing Library

---

## Project Structure

```text
├── client/                  # React + Vite + Tailwind frontend
│   ├── public/sw.js         # Static-shell-only service worker
│   └── src/
│       ├── components/      # Layout, ProtectedRoute, QrCodeGraphic, RouteMapIllustration, SimulationBanner
│       ├── context/         # AuthContext (server session + CSRF)
│       ├── lib/             # API fetch client with offline detection
│       ├── pages/           # HomeDashboard, EmergencyFlowPage, DoorCardPage, Login/Register, Portals
│       └── __tests__/       # Vitest + RTL tests
├── server/                  # Express + Prisma + TypeScript backend
│   ├── prisma/
│   │   ├── schema.prisma            # Active SQLite schema (local dev)
│   │   ├── schema.postgresql.prisma # Production PostgreSQL schema
│   │   └── seed.ts                  # Rooms, kits, steps, contacts, dev accounts
│   └── src/
│       ├── middleware/      # Session cookie auth, CSRF, RBAC, audit logging
│       ├── routes/          # public, auth, incidents, responder, admin
│       └── __tests__/       # Supertest + Prisma integration tests
├── .env.example             # Environment variable template (no real secrets)
└── package.json             # Root npm workspace scripts
```

---

## Local Setup & Run Instructions

### Prerequisites
- Node.js `>= 20` and npm `>= 10`

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `server/.env` (a development-only `server/.env` is preconfigured for local SQLite startup; **change `SESSION_SECRET` and seed passwords before any shared deployment**):
- `PORT=4000`
- `CLIENT_ORIGIN=http://localhost:5173`
- `DATABASE_URL="file:./dev.db"` (or PostgreSQL URI in production)
- `SESSION_SECRET` (random 32+ char string)
- `SAFELINK_SIMULATION_MODE=true`

### 3. Push database schema & seed sample data
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Start development servers (API + Web)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api/health`

### 5. Typecheck, Test, and Production Build
```bash
npm run lint
npm run test
npm run build
```

---

## Development Seed Accounts (Simulation Demo Only)

Created by `server/prisma/seed.ts` using passwords from `SEED_*_PASSWORD` env vars (defaults in `.env.example`):

| Role | Email | Default Dev Password |
| :--- | :--- | :--- |
| **Student** | `student.h1@campus.edu.test` | `ChangeMeStudent!2026` |
| **Responder (Night Guard)** | `guard.rakesh@campus.edu.test` | `ChangeMeGuard!2026` |
| **Responder (Warden)** | `warden.bh6@campus.edu.test` | `ChangeMeGuard!2026` |
| **Admin** | `admin.safelink@campus.edu.test` | `ChangeMeAdmin!2026` |

> Self-registration (`/register`) always assigns `STUDENT` role and rejects privilege escalation.

---

## Switching to PostgreSQL & Deploying to Production

1. Replace `server/prisma/schema.prisma` with `server/prisma/schema.postgresql.prisma`.
2. Set `DATABASE_URL` to your managed PostgreSQL connection string in environment variables.
3. Run `npx prisma migrate deploy` and seed verified rooms/contacts.
4. Deploy `server` (`npm --workspace=server run build && npm --workspace=server run start`) behind HTTPS with `NODE_ENV=production` and a strong `SESSION_SECRET`, and host `client/dist` (`npm --workspace=client run build`) on Vercel/Netlify/Nginx proxying `/api/*` to the backend.
5. **Before disabling Simulation Mode:** Obtain formal institutional approval, replace all placeholder phone numbers with verified 24/7 campus control/guard/health-centre lines, audit every physical Room QR door card, and conduct supervised end-to-end drills.
