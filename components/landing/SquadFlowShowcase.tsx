"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  Flame,
  Lock,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { sfx } from "@/lib/sound/sfx";

const ROOM_STEPS = [
  {
    id: "swipe",
    num: "01",
    label: "Dare ya Bail",
    headline: "Match on the actual adventure in 20 seconds.",
    body: "Everyone swipes real Bucketlistt experiences independently—so the loudest person in WhatsApp doesn't hijack the plan. If someone bails on 83m Bungee, Safe-Mode automatically surfaces 16km Rafting or Corbett Safari.",
    icon: Flame,
    highlights: [
      "Independent swipes prevent group-chat peer pressure",
      "Instant squad match % across all 6 India adventures",
      "Built-in Safe-Mode fallback when heights trigger hesitation",
    ],
  },
  {
    id: "budget",
    num: "02",
    label: "Secret Budget Poker",
    headline: "Zero money awkwardness. Ever.",
    body: "Every friend drops a face-down adventure budget card. TripSync never reveals individual numbers—only the safe group sweet spot plus the estimated 10% Bucketlistt slot-lock amount needed today.",
    icon: Wallet,
    highlights: [
      "Individual spend limits stay 100% private",
      "Anchors on the lowest comfortable tier so nobody drops out",
      "Shows realistic 10% slot-lock preview instead of scary full totals",
    ],
  },
  {
    id: "shield",
    num: "03",
    label: "Fear & Safety Shield",
    headline: "Surface hidden fears without killing the vibe.",
    body: "Friends secretly toggle real blockers—nervous about heights, non-swimmer, or wanting official operator safety & eligibility docs first. The squad sees only anonymous counts and an actionable prep list.",
    icon: ShieldCheck,
    highlights: [
      "Strictly anonymous totals—no names attached",
      "Highlights exact operator rules to verify on Bucketlistt",
      "Zero badges, zero points, zero awkward calling-out",
    ],
  },
  {
    id: "pass",
    num: "04",
    label: "Wheel & Adventure Pass",
    headline: "Kill 'kal dekhte hain' with one shareable pass.",
    body: "Spin the tie-breaker wheel if two adventures are neck-and-neck, tap free weekends on the overlap heatmap, hold 2 seconds for a Pinky Promise, and drop the Adventure Pass straight into WhatsApp.",
    icon: Ticket,
    highlights: [
      "Live weekend overlap heatmap finds the single best Sat–Sun",
      "2-second hold Pinky Promise turns maybe into real commitment",
      "Eligibility-gated handoff directly to Bucketlistt official info",
    ],
  },
];

const COLD_FEET_PILLARS = [
  {
    number: "01",
    problem: "“It’s too expensive right now”",
    reality:
      "Friends hesitate to admit a tight month in group chat, so they stay silent until the plan dies.",
    solution: "Secret Budget Poker + 10% Slot Lock Clarity",
    solutionDetail:
      "Hidden cards find the safe budget sweet spot without exposing anyone, while clarifying that Bucketlistt lets groups hold slots with 10% today.",
    icon: Wallet,
  },
  {
    number: "02",
    problem: "“I’m secretly scared of heights / water”",
    reality:
      "Nobody wants to look like the one holding the squad back, so they invent a last-minute excuse.",
    solution: "Anonymous Fear Shield + Safe-Mode Backups",
    solutionDetail:
      "Flag fears or official safety questions privately. TripSync surfaces anonymous counts and pairs high-thrill drops with calmer Safe-Mode alternatives.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    problem: "“Let’s figure out dates next week”",
    reality:
      "Open-ended 'when are you free?' messages bury plans under 200 memes within an hour.",
    solution: "Weekend Heatmap + Tie-Breaker Wheel",
    solutionDetail:
      "One-tap weekend overlap highlights the top Sat–Sun instantly, and a shareable Squad Adventure Pass locks the decision cleanly.",
    icon: Calendar,
  },
];

export function SquadFlowShowcase() {
  const router = useRouter();
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const activeStep = ROOM_STEPS[activeStepIdx];

  return (
    <>
      {/* Interactive 4-Step Squad Room Architecture */}
      <section
        id="how-it-works"
        className="relative bg-[#070B14] text-white py-20 sm:py-28 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-0 bg-dark-grid opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-72 w-[680px] rounded-full bg-[#C8FF00]/10 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-[#C8FF00]">
              <Users className="h-3.5 w-3.5" />
              Inside Every 5-Second Squad Room
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]">
              Four focused steps from group-chat chaos to a locked adventure.
            </h2>
            <p className="text-base sm:text-lg text-white/65 leading-relaxed">
              No login walls, no plain polls, no pointless points or badges. Every step removes one
              real reason friend groups stall.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Step Selector Rail */}
            <div className="lg:col-span-5 space-y-2.5">
              {ROOM_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const active = idx === activeStepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setActiveStepIdx(idx);
                    }}
                    className={`w-full text-left rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer ${
                      active
                        ? "border-[#C8FF00]/60 bg-white/[0.08] shadow-[0_12px_32px_-16px_rgba(200,255,0,0.3)]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            active
                              ? "bg-[#C8FF00] text-[#070B14]"
                              : "bg-white/10 text-white/75"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                            STEP {step.num}
                          </span>
                          <p className="font-display text-base sm:text-lg font-bold text-white">
                            {step.label}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform ${
                          active ? "text-[#C8FF00] translate-x-0.5" : "text-white/30"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Visual Preview Stage */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="rounded-[28px] border border-white/15 bg-[#0E1629] p-6 sm:p-8 space-y-6 shadow-2xl"
                >
                  <div className="space-y-3">
                    <span className="font-mono text-xs uppercase tracking-widest text-[#C8FF00]">
                      Step {activeStep.num} · {activeStep.label}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {activeStep.headline}
                    </h3>
                    <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                      {activeStep.body}
                    </p>
                  </div>

                  {/* Contextual Mini-UI Preview */}
                  <div className="rounded-2xl border border-white/10 bg-[#070B14] p-5">
                    {activeStep.id === "swipe" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-white/55">SQUAD LIVE MATCHBOARD</span>
                          <span className="text-[#C8FF00] font-semibold">4 friends swiped</span>
                        </div>
                        {[
                          { name: "Rishikesh 16km River Rafting", pct: 94, tag: "Safe-Mode Match" },
                          { name: "Tehri Lake Paragliding & Jet Ski", pct: 82, tag: "High Thrill" },
                          { name: "Rishikesh 83m Bungee Jumping", pct: 68, tag: "1 Friend Bailed" },
                        ].map((row) => (
                          <div key={row.name} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="text-white">{row.name}</span>
                              <span className="font-mono text-[#C8FF00]">{row.pct}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                              <div
                                style={{ width: `${row.pct}%` }}
                                className="h-full rounded-full bg-[#C8FF00]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeStep.id === "budget" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          {["Aarav · Locked", "Meera · Locked", "Kabir · Locked", "You · Locked"].map(
                            (p) => (
                              <span
                                key={p}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80"
                              >
                                <Lock className="h-3 w-3 text-[#C8FF00]" />
                                {p}
                              </span>
                            )
                          )}
                        </div>
                        <div className="rounded-xl bg-[#C8FF00] p-4 text-[#070B14] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-[10px] font-bold uppercase tracking-wider">
                              Revealed Safe Group Zone
                            </p>
                            <p className="font-display text-xl font-extrabold">
                              ₹4k – ₹7k · Balanced Adventure
                            </p>
                          </div>
                          <span className="rounded-lg bg-[#070B14] px-3 py-1.5 font-mono text-xs font-bold text-[#C8FF00]">
                            ~₹400–₹700 today (10%)
                          </span>
                        </div>
                      </div>
                    )}

                    {activeStep.id === "shield" && (
                      <div className="space-y-2.5">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">
                          ANONYMOUS COMFORT RADAR (ZERO NAMES SHOWN)
                        </p>
                        {[
                          { label: "Want official operator safety & eligibility info first", count: 2 },
                          { label: "Heights make me nervous — Safe-Mode backup helps", count: 1 },
                        ].map((sig) => (
                          <div
                            key={sig.label}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs"
                          >
                            <span className="text-white/90 font-medium">{sig.label}</span>
                            <span className="rounded-full bg-[#C8FF00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#070B14] shrink-0">
                              {sig.count} {sig.count === 1 ? "friend" : "friends"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeStep.id === "pass" && (
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-[#C8FF00] p-3.5 text-[#070B14]">
                          <p className="font-mono text-[9px] font-bold uppercase">ADVENTURE</p>
                          <p className="font-display text-sm font-extrabold mt-1">
                            16km River Rafting
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
                          <p className="font-mono text-[9px] uppercase text-white/55">SAFE ZONE</p>
                          <p className="font-display text-sm font-extrabold text-white mt-1">
                            ₹4k – ₹7k
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
                          <p className="font-mono text-[9px] uppercase text-white/55">WEEKEND</p>
                          <p className="font-display text-sm font-extrabold text-white mt-1">
                            Next Sat–Sun (4/4)
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Feature Bullets */}
                  <ul className="space-y-2.5">
                    {activeStep.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2.5 text-sm text-white/80"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8FF00]/15 text-[#C8FF00]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        router.push("/squad");
                      }}
                      className="btn-tactile-lime inline-flex h-12 items-center gap-2 rounded-xl bg-[#C8FF00] px-5 text-sm font-extrabold text-[#070B14] cursor-pointer"
                    >
                      <span>Try This Inside a Live Room</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Why Friend Plans Stall (Editorial Reality Section) */}
      <section id="why-cold-feet" className="bg-white py-20 sm:py-28 border-b border-[#E5E1D8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D8] bg-[#F8F7F4] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0F172A]">
              <Compass className="h-3.5 w-3.5 text-[#FF4D2A]" />
              Why Group Adventures Never Leave Chat
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.06]">
              Designed for the exact moment excitement turns into hesitation.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {COLD_FEET_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.number}
                  className="flex flex-col justify-between rounded-[28px] border border-[#E5E1D8] bg-[#F8F7F4] p-7 space-y-6 hover:border-[#0B1221]/25 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1221] text-[#C8FF00]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-[#525B6D]">
                        BLOCKER {item.number}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
                        {item.problem}
                      </h3>
                      <p className="text-sm text-[#525B6D] mt-2 leading-relaxed">
                        {item.reality}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E5E1D8] bg-white p-4 space-y-1.5">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF4D2A]">
                      TripSync Fix
                    </p>
                    <p className="font-display text-sm font-extrabold text-[#0F172A]">
                      {item.solution}
                    </p>
                    <p className="text-xs text-[#525B6D] leading-relaxed">
                      {item.solutionDetail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
