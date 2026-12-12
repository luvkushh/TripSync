# TripSync

**Kill "kal dekhte hain" in 60 seconds.** *(Built for Bucketlistt India)*

- **Live App (Vercel):** https://tripsync-eight-gules.vercel.app

TripSync is a mobile-first **Group Adventure Decision App** built for friend groups who stall on trips due to budget awkwardness, fear/hesitation, or endless WhatsApp debates. Drop friends into a 5-second private squad room, play 4 quick Bucketlistt India adventure games, and walk out with a shareable Boarding Pass and a 10% slot-lock handoff to Bucketlistt.

---

## Core Product Journey

### 1. 5-Second Private Squad Room (`/squad` & `/squad/[code]`)
Zero-signup room creation with a shareable 6-character room code (`TRP...`) and 4 quick group steps:
1. **Dare ya Bail?** — Swipe Bucketlistt India adventures with instant **Safe-Mode** backups if anyone bails.
2. **Secret Budget Poker** — Anonymous budget voting with zero money awkwardness + Bucketlistt 10% lock-today reveal.
3. **Fear & Safety Shield / Squad Roast** — Playful group engagement + anonymous concern check.
4. **Spin Wheel & Boarding Pass** — Tie-breaker wheel + Partiful-style shareable Boarding Pass for WhatsApp and eligibility-gated Bucketlistt handoff.

### 2. Thrill Wall (`/community`)
Curated social proof & adventure highlights from real Bucketlistt India experiences.

### 3. 45s Solo Trip Check (`/experience`)
Fast solo decision flow across **Wallet**, **Comfort**, **Date**, and **Decision Point** that identifies the exact blocker (`Budget Clarity Needed`, `More Information Needed`, `Scheduling Conflict`, `Group Decision Pending`) with practical next steps and an age-gated Bucketlistt handoff.

### 4. Internal Insights Dashboard (`/insights`)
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

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run typecheck
npm run build
```
