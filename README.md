# TripSync

#Team
-Luvkush Kumar
_Bhuvan TK

**Kill "kal dekhte hain" in 60 seconds.** *(Built for Bucketlistt India · Team No Mercy #09)*

- **Live App (Vercel):** https://tripsync-eight-gules.vercel.app
- **Repository:** https://github.com/luvkushh/TripSync

TripSync is a mobile-first **Group Adventure Decision App** for friend groups who stall before booking due to budget awkwardness, first-time fear, or endless WhatsApp debates. Friends join a private **Group Room** in 5 seconds (no login needed), vote on Bucketlistt India adventures, pick a secret budget, and walk out with a shareable **Trip Pass** and a tracked **Book with 10% Today** handoff to Bucketlistt.

---

## Core Product Journey

### 1. Private Group Room (`/squad` & `/squad/[code]`)
Zero-signup room creation with a shareable 6-character room code (`TRP...`) and 4 simple steps:
1. **Step 1 · Pick Adventures** — Vote **No**, **Must do**, or **I'm in!** on 6 real Bucketlistt India adventures, with automatic **Beginner friendly** alternatives (like 16km Ganga Rafting or Jim Corbett Safari) if high-thrill options feel too scary.
2. **Step 2 · Secret Budget** — Everyone picks a budget privately. Only the group's comfortable budget range is shown, plus the Bucketlistt **10% today** booking estimate.
3. **Step 3 · Fun Titles** — 3 quick group votes to add playful friend titles (*Always Ready*, *'Kal Dekhte Hain' Champ*, *Camera Crew*) to the final pass.
4. **Trip Pass & Promise to go** — Pick matching free weekends, hold 2 seconds to promise you'll go, download a shareable PNG Trip Pass, share on WhatsApp, and click **Book on Bucketlistt (10% Today) →** with UTM/team tracking.
5. **Trip Photos** — Shared group album inside the room so everyone uploads and views trip photos in one place.

### 2. Trip Photos Wall (`/community`)
Public gallery of real group trip photos across Rishikesh, Tehri Lake, Mussoorie, Jim Corbett, and Jaipur — with 1-tap **Plan This Trip** and **Book (10%)** actions.

### 3. 30-sec Solo Check (`/experience`)
Quick 2-step solo check to identify what is holding someone back (**Budget**, **Fear**, or **Dates**), recommend a beginner-friendly backup when needed, and link directly to Bucketlistt or a new Group Room.

### 4. Internal Insights Dashboard (`/insights`)
Passcode-protected analytics view displaying real anonymous funnel events (rooms created, steps completed, budgets revealed, passes shared, and Bucketlistt handoff clicks) with date filters and zero fabricated metrics.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Lucide Icons, Framer Motion
- **Charts & Validation:** Recharts, Zod
- **Storage:** Vercel Blob (`@vercel/blob`) + Supabase PostgreSQL (with automatic local JSON fallback for development)
- **Analytics:** PostHog (optional) + server-persisted anonymous event tracking (no PII)
- **Deployment:** Vercel

---

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Never commit `.env.local` or secret keys. Copy `.env.example` and configure your own values locally or in Vercel Project Settings.

---

## Verification Commands

```bash
npm run typecheck
npm run build
```

## License

MIT — see [LICENSE](./LICENSE).
