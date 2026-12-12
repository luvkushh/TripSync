"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ExternalLink,
  Flame,
  RotateCcw,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { getExperienceById, SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";

const HESITATION_CHOICES: {
  reason: "Budget" | "Fear" | "Dates";
  emoji: string;
  title: string;
  sub: string;
  fixHeadline: string;
  fixBody: string;
}[] = [
  {
    reason: "Budget",
    emoji: "💸",
    title: "Wallet / Budget Clash",
    sub: "Upfront cost feels heavy or friends have different budgets.",
    fixHeadline: "Bucketlistt 10% Lock solves this instantly!",
    fixBody:
      "You only pay 10% today to lock your slot and pay the remaining 90% when you reach the venue — nobody fronts the whole group's cash.",
  },
  {
    reason: "Fear",
    emoji: "🫣",
    title: "Nerves / First-Time Jitters",
    sub: "Heights, rapids, or first-time jitters holding someone back.",
    fixHeadline: "Start in Safe-Mode — zero embarrassment!",
    fixBody:
      "Pair high-thrill friends with a Bucketlistt Safe-Mode favorite like Rishikesh 16km River Rafting or Jim Corbett Jungle Safari so everyone comes along.",
  },
  {
    reason: "Dates",
    emoji: "📅",
    title: "Date & Leave Chaos",
    sub: "Endless 'bhai next weekend' loops in the WhatsApp group.",
    fixHeadline: "Lock 1 weekend in 60 seconds inside a Squad Room",
    fixBody:
      "Drop everyone into a 5-sec TripSync room, tap free weekends on the live heatmap, and seal a Pinky Promise before plans fade.",
  },
];

export function SoloColdFeetFlow() {
  const [selectedExpId, setSelectedExpId] = useState<string | null>(null);
  const [blocker, setBlocker] = useState<(typeof HESITATION_CHOICES)[number] | null>(null);
  const [pulse, setPulse] = useState<"yes_book_now" | "still_thinking" | null>(null);

  const selectedExp = getExperienceById(selectedExpId);
  const selectedMeta = selectedExp ? ADVENTURE_PLAY_META[selectedExp.id] : null;
  const safeBackup =
    selectedMeta?.isHighThrill && blocker?.reason === "Fear"
      ? getExperienceById(selectedMeta.safeModeBackupId)
      : null;

  const targetExp = safeBackup ?? selectedExp ?? SAMPLE_EXPERIENCES[1];

  const handleSelectExp = (id: string) => {
    sfx.pop();
    setSelectedExpId(id);
    void trackEvent("experience_selected", {
      properties: { experience_id: id, mode: "solo_45s" },
    });
  };

  const handlePickBlocker = (item: (typeof HESITATION_CHOICES)[number]) => {
    sfx.win();
    setBlocker(item);
    void trackEvent("hesitation_logged", {
      properties: {
        reason: item.reason,
        source: "solo_45s_check",
        experience_id: selectedExpId,
      },
    });
    void trackEvent("check_completed", {
      properties: { reason: item.reason, experience_id: selectedExpId },
    });
  };

  const handleOpenBucketlistt = async () => {
    sfx.win();
    const handoff = buildBucketlisttHandoffTarget(targetExp.id, "solo_trip_check_cta");
    await trackEvent("bucketlistt_click", {
      properties: {
        source: "solo_45s_check",
        experience_id: targetExp.id,
        experience_name: targetExp.name,
        team_tag: handoff.campaignTag,
      },
    });
    if (handoff.destinationUrl) {
      window.open(handoff.destinationUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <main className="flex-1 bg-adventure-dots py-8 sm:py-12 px-4">
      <div className="mx-auto max-w-4xl">
        <AnimatePresence mode="wait">
          {!selectedExp ? (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
                  ⚡ 45-SEC SOLO TRIP CHECK · STEP 1/2
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1020]">
                  Which Bucketlistt adventure is stuck in your head?
                </h1>
                <p className="text-sm text-[#525B6D]">
                  Tap one real Bucketlistt India thrill to diagnose what&apos;s stopping you.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SAMPLE_EXPERIENCES.map((exp) => {
                  const meta = ADVENTURE_PLAY_META[exp.id];
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => handleSelectExp(exp.id)}
                      className="group text-left overflow-hidden rounded-3xl border-2 border-[#E6E1D6] bg-white hover:border-[#0B1020] hover:shadow-lg transition-all cursor-pointer flex flex-col"
                    >
                      <div className="relative h-44 w-full overflow-hidden bg-[#0B1020]">
                        <Image
                          src={exp.imageUrl}
                          alt={exp.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/30 to-transparent" />
                        <span className="absolute top-3 left-3 rounded-full bg-[#0B1020]/85 px-2.5 py-1 text-[10px] font-extrabold text-[#C8FF00]">
                          {meta?.emoji} {meta?.vibeTag}
                        </span>
                        <p className="absolute bottom-3 left-3 right-3 font-display text-base font-extrabold text-white leading-snug">
                          {exp.name}
                        </p>
                      </div>
                      <div className="p-4 flex items-center justify-between gap-2 text-xs font-bold text-[#525B6D]">
                        <span className="truncate">{meta?.locationVibe}</span>
                        <span className="text-[#F24822] shrink-0">Pick →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : !blocker ? (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto max-w-xl rounded-[30px] border-2 border-[#0B1020] bg-white p-6 sm:p-8 space-y-5 shadow-[0_10px_0_rgba(11,16,32,0.12)]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
                  STEP 2/2 · {selectedExp.name}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1020] mt-2.5">
                  Be honest — what&apos;s holding you back?
                </h2>
              </div>

              <div className="space-y-3">
                {HESITATION_CHOICES.map((item) => (
                  <button
                    key={item.reason}
                    type="button"
                    onClick={() => handlePickBlocker(item)}
                    className="w-full text-left rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] p-4 hover:border-[#0B1020] hover:bg-white transition-all cursor-pointer flex items-center gap-3.5"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white border border-[#E6E1D6] text-2xl">
                      {item.emoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-base font-extrabold text-[#0B1020]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#525B6D] mt-0.5">{item.sub}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#F24822] shrink-0" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedExpId(null)}
                className="text-xs font-bold text-[#525B6D] hover:text-[#0B1020] cursor-pointer"
              >
                ← Pick another adventure
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step-result"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto max-w-2xl rounded-[32px] border-2 border-[#0B1020] bg-[#0B1020] text-white overflow-hidden shadow-[0_14px_0_rgba(11,16,32,0.14)]"
            >
              <div className="relative h-48 w-full">
                <Image
                  src={targetExp.imageUrl}
                  alt={targetExp.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/50 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C8FF00] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0B1020]">
                    {safeBackup ? "🛡️ SAFE-MODE RECOMMENDATION" : `DIAGNOSIS · ${blocker.reason.toUpperCase()}`}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
                    {targetExp.name}
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 space-y-1.5">
                  <p className="font-display text-lg font-extrabold text-[#C8FF00] flex items-center gap-2">
                    {safeBackup ? <ShieldCheck className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
                    <span>{blocker.fixHeadline}</span>
                  </p>
                  <p className="text-sm text-white/85 leading-relaxed">{blocker.fixBody}</p>
                </div>

                {/* 1-tap Booking Intent Micro-Pulse */}
                <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-extrabold text-white">
                    Would you lock a 10% slot now?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setPulse("yes_book_now");
                        void trackEvent("booking_intent_pulse", {
                          properties: { intent: "yes_book_now", source: "solo_45s_check" },
                        });
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        pulse === "yes_book_now"
                          ? "bg-[#C8FF00] text-[#0B1020]"
                          : "bg-white/10 text-white hover:bg-[#C8FF00] hover:text-[#0B1020]"
                      }`}
                    >
                      Yes 🔥
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setPulse("still_thinking");
                        void trackEvent("booking_intent_pulse", {
                          properties: { intent: "still_thinking", source: "solo_45s_check" },
                        });
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        pulse === "still_thinking"
                          ? "bg-white text-[#0B1020]"
                          : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      Still thinking
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => void handleOpenBucketlistt()}
                    className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white cursor-pointer"
                  >
                    <Flame className="h-5 w-5 text-[#C8FF00]" />
                    <span>Check Live 10% Slots on Bucketlistt →</span>
                    <ExternalLink className="h-4 w-4" />
                  </button>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Link
                      href="/squad"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#C8FF00] px-4 text-xs font-extrabold text-[#0B1020] hover:bg-[#B5E800]"
                    >
                      <Users className="h-4 w-4" />
                      <span>Turn into 5-Sec Squad Room</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExpId(null);
                        setBlocker(null);
                        setPulse(null);
                      }}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Check Another Adventure</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
