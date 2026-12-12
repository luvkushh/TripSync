# ColdFeet by TripSync

**Kill "kal dekhte hain" in 60 seconds.** *(Built for Bucketlistt India)*

- **Live App:** https://tripsync-hoyl.onrender.com

ColdFeet by TripSync is a mobile-first **Adventure Decision Intelligence** web app built for friend groups who stall on group trips due to budget awkwardness, fear/hesitation, or endless WhatsApp debates. Drop friends into a 5-second private squad room, play 4 quick Bucketlistt India adventure games, and walk out with a shareable Boarding Pass and a 10% slot-lock handoff to Bucketlistt.

---

## Core Product Journey

### 1. 5-Second Private Squad Room (`/squad` & `/squad/[code]`)
Zero-signup room creation with a shareable 6-character room code (`TRP...`) and 4 quick group games:
1. **Dare ya Bail?** — Swipe cards on Bucketlistt India adventures with instant **Safe-Mode** backups if anyone bails.
2. **Secret Budget Poker** — Anonymous budget voting with zero money awkwardness + Bucketlistt 10% lock-today reveal.
3. **Squad Roast Titles** — Playful group callouts crowning your *Ride-or-Die*, *Kal Dekhte Hain Champ*, and *Camera Crew*.
4. **Spin & Boarding Pass** — Tie-breaker wheel + Partiful-style shareable Boarding Pass for WhatsApp and eligibility-gated Bucketlistt handoff.

### 2. 45s Solo Cold Feet Check (`/experience`)
Fast solo decision flow across **Wallet**, **Comfort**, **Date**, and **Decision Point** that maps real answers into actionable hesitation insights (`Budget Clarity Needed`, `More Information Needed`, `Scheduling Conflict`, `Group Decision Pending`) with practical next steps and an age-gated Bucketlistt handoff.

### 3. Internal Insights Dashboard (`/insights`)
Passcode-protected analytics view displaying engagement KPIs, hesitation breakdown, dimension responses, and a user-journey funnel with date filters and an honest empty state.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Animation:** Tailwind CSS v4, CVA primitives, Lucide Icons, Framer Motion
- **Charts & Validation:** Recharts, Zod
- **Database:** Supabase PostgreSQL (with automatic Local/Demo persistence fallback when unconfigured)
- **Analytics:** PostHog (optional) + server-persisted anonymous telemetry events (no PII)
- **Deployment:** Vercel

---

## Project Structure

```text
app/
  page.tsx                       # Landing page + interactive Dare ya Bail preview
  squad/page.tsx                 # Create or join a 5-sec private squad room
  squad/[code]/page.tsx          # Live squad lobby, 4 mini-games & Boarding Pass
  experience/page.tsx            # 45s Solo Cold Feet Check
  insights/page.tsx              # Passcode-protected Internal Insights Dashboard
  api/
    squads/route.ts              # Create squad rooms
    squads/[code]/route.ts       # Join, vote, advance games & fetch room state
    sessions/route.ts            # Anonymous session creation
    responses/route.ts           # Solo check responses
    insights/route.ts            # Deterministic scoring (POST) & aggregate metrics (GET)
    insights/auth/route.ts       # HMAC-signed HTTP-only dashboard cookie auth
    shares/route.ts              # Share tracking
    outbound/route.ts            # Eligibility-validated Bucketlistt handoff tracking
    events/route.ts              # Anonymous analytics ingestion
components/
  landing/                       # LandingHero
  squad/                         # SquadEntryView, SquadLobbyView, SquadRoomShell, games/*
  solo/                          # SoloColdFeetFlow
  receipt/                       # BucketlisttHandoffCard
  dashboard/                     # InsightsDashboard
  layout/                        # AppHeader, AppFooter, BrandMark, AnalyticsProvider
  ui/                            # Button, Card, Badge primitives
data/
  experiences.ts                 # Bucketlistt India sample adventure catalog
  questions.ts                   # Solo Cold Feet Check questions & scoring weights
  squadGames.ts                  # Squad game metadata & roast prompts
lib/
  analytics/                     # Anonymous session storage & event tracking
  auth/                          # HMAC-signed dashboard session auth
  scoring/                       # Deterministic hesitation scoring engine
  sound/                         # Interactive Web Audio SFX
  supabase/                      # Server-only Supabase client + Local/Demo fallback store
  tracking/                      # Bucketlistt outbound URL builder
  validation/                    # Zod schemas
supabase/
  migrations/001_initial_schema.sql
```

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (server-only) | Server-side writes & aggregate reads |
| `NEXT_PUBLIC_POSTHOG_KEY` | Optional | PostHog project API key |
| `NEXT_PUBLIC_POSTHOG_HOST` | Optional | PostHog host (defaults to `https://us.i.posthog.com`) |
| `NEXT_PUBLIC_BUCKETLISTT_URL` | Configurable | External destination URL for Bucketlistt handoff |
| `NEXT_PUBLIC_TEAM_TAG` | Optional | Campaign/team tracking tag (`tripsync_coldfeet`) |
| `INSIGHTS_DASHBOARD_PASSWORD` | Recommended | Passcode protecting `/insights` |
| `INSIGHTS_SESSION_SECRET` | Recommended | Secret key for signing dashboard HTTP-only cookies |

### 3. Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Local / Demo Mode:** When Supabase keys are left blank, the app stores real sessions, squad rooms, and analytics in git-ignored local JSON files (`.cold-feet-local-data.json` and `.tripsync-squads-local.json`) so you can run the full app with zero setup.

---

## Supabase Database Setup

1. Create a Supabase project.
2. Run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` or Vercel Project Environment Variables.

---

## Verification Commands

```bash
npm run typecheck
npm run build
```
