"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ExternalLink,
  Flame,
  Hand,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { getExperienceById, SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";
import { ConfettiBurst } from "@/components/squad/ConfettiBurst";

interface ExcuseCard {
  id: string;
  reason: "Budget" | "Fear" | "Dates";
  emoji: string;
  excuseTitle: string;
  excuseSub: string;
  bg: string;
  comebackTitle: string;
  comebackBody: string;
  recommendedSafeId: string;
}

const EXCUSES: ExcuseCard[] = [
  {
    id: "paise",
    reason: "Budget",
    emoji: "💸",
    excuseTitle: "Paise tight hain bro",
    excuseSub: "“Month-end chal raha hai yaar…”",
    bg: "bg-[#FEF3C7] border-[#FACC15]",
    comebackTitle: "EXCUSE DESTROYED 💥 — Sirf 10% Aaj!",
    comebackBody:
      "Bucketlistt pe poora paisa aaj nahi dena! Bas 10% (~₹150–₹400) deke apna slot lock karo — baaki 90% jab pahunchoge tab dena.",
    recommendedSafeId: "rishikesh-rafting",
  },
  {
    id: "heights",
    reason: "Fear",
    emoji: "🫣",
    excuseTitle: "Heights se phat ti hai",
    excuseSub: "“83m dekh ke chakkar aate hain…”",
    bg: "bg-[#FCE7F3] border-[#F472B6]",
    comebackTitle: "NO SHAME! 🛡️ Safe-Mode Unlocked",
    comebackBody:
      "Zero-height thrill chahiye? Jim Corbett Open-Gypsy Jungle Safari ya Rishikesh 16km Rafting — full squad masti, zero freefall panic!",
    recommendedSafeId: "jim-corbett-safari",
  },
  {
    id: "flakers",
    reason: "Dates",
    emoji: "🤡",
    excuseTitle: "Mere dost sab flaker hain",
    excuseSub: "“Goa plan 5 saal se pending hai…”",
    bg: "bg-[#DBEAFE] border-[#60A5FA]",
    comebackTitle: "EXCUSE DESTROYED 💥 — Roast Them Live!",
    comebackBody:
      "Unhe 5-sec TripSync Squad Room bhejo. Jo bail karega uske naam ke aage Boarding Pass pe ''Kal Dekhte Hain' Champion' chhap jayega!",
    recommendedSafeId: "tehri-paragliding-jetski",
  },
  {
    id: "mummy",
    reason: "Fear",
    emoji: "👩",
    excuseTitle: "Mummy nahi maanegi",
    excuseSub: "“Beta ghar pe baith, safe reh…”",
    bg: "bg-[#DCFCE7] border-[#4ADE80]",
    comebackTitle: "100% MUMMY-APPROVED THRILL 🎈",
    comebackBody:
      "Jaipur Sunrise Hot Air Balloon ya Jim Corbett Safari — licensed operators, royal sunrise views, aur family WhatsApp group mein flex!",
    recommendedSafeId: "jaipur-hot-air-balloon",
  },
];

export function SoloColdFeetFlow() {
  const [stage, setStage] = useState<"excuse" | "edge" | "persona">("excuse");
  const [selectedExcuse, setSelectedExcuse] = useState<ExcuseCard | null>(null);

  // Stage 2: 3-second Edge Check vibrating simulator
  const [holdPct, setHoldPct] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [jumped, setJumped] = useState(false);
  const [courageScore, setCourageScore] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [pulse, setPulse] = useState<"yes_book_now" | "still_thinking" | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handlePickExcuse = (card: ExcuseCard) => {
    sfx.flip();
    setSelectedExcuse(card);
    void trackEvent("hesitation_logged", {
      properties: { reason: card.reason, source: "solo_test_your_nerve", excuse_id: card.id },
    });
    void trackEvent("before_intent_logged", {
      properties: { mood: "cold_feet_browsing", source: "solo_test_your_nerve" },
    });
  };

  const finishEdgeCheck = (didJump: boolean, finalPct: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsHolding(false);
    setJumped(didJump);

    const score = didJump
      ? 92
      : finalPct >= 50
        ? 64
        : 28;
    setCourageScore(score);
    setStage("persona");

    void trackEvent("check_completed", {
      properties: {
        mode: "solo_test_your_nerve",
        courage_score: score,
        did_jump: didJump,
        excuse: selectedExcuse?.id ?? null,
      },
    });
    void trackEvent("game_completed", {
      properties: { game: "solo_test_your_nerve" },
    });

    if (didJump) {
      sfx.win();
      setConfettiKey((k) => k + 1);
    } else {
      sfx.pop();
    }
  };

  const startHold = () => {
    setIsHolding(true);
    const start = Date.now();
    const duration = 2600;
    let lastTick = 0;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setHoldPct(pct);

      const step = Math.floor(pct / 14);
      if (step > lastTick) {
        lastTick = step;
        sfx.tick();
      }

      if (pct >= 100) {
        finishEdgeCheck(true, 100);
      }
    }, 40);
  };

  const cancelHold = () => {
    if (!isHolding) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setIsHolding(false);
    if (holdPct < 100) {
      // Gently reset if tiny accidental tap, or let them try again / chicken out
      if (holdPct < 20) {
        setHoldPct(0);
      }
    }
  };

  // Pick Persona + Matched Bucketlistt India Adventure
  const persona =
    courageScore >= 85
      ? {
          title: "Certified Ride-or-Die",
          emoji: "🔥",
          tagline: "You stared down an 83m Himalayan drop and didn't blink once.",
          exp: getExperienceById("rishikesh-bungee") ?? SAMPLE_EXPERIENCES[0],
        }
      : courageScore >= 55
        ? {
            title: "Selective Daredevil",
            emoji: "🌊",
            tagline: "High thrill with friends, zero solo madness. Rapids & combos are your zone!",
            exp:
              getExperienceById(selectedExcuse?.recommendedSafeId) ??
              getExperienceById("rishikesh-rafting") ??
              SAMPLE_EXPERIENCES[1],
          }
        : {
            title: "Camera Crew Only (Safe-Mode Royalty)",
            emoji: "📸",
            tagline:
              "Smart move — skip the freefall panic and lock a legendary Safe-Mode Bucketlistt thrill!",
            exp:
              getExperienceById(selectedExcuse?.recommendedSafeId) ??
              getExperienceById("jim-corbett-safari") ??
              SAMPLE_EXPERIENCES[4],
          };

  const matchedMeta = ADVENTURE_PLAY_META[persona.exp.id];
  const bpm = 76 + Math.round((holdPct / 100) * 74);

  const handleOpenBucketlistt = async () => {
    sfx.win();
    const handoff = buildBucketlisttHandoffTarget(persona.exp.id, "solo_nerve_persona_cta");
    await trackEvent("bucketlistt_click", {
      properties: {
        source: "solo_test_your_nerve",
        experience_id: persona.exp.id,
        experience_name: persona.exp.name,
        courage_score: courageScore,
        team_tag: handoff.campaignTag,
      },
    });
    if (handoff.destinationUrl) {
      window.open(handoff.destinationUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <main className="flex-1 bg-adventure-dots py-7 sm:py-11 px-4">
      <ConfettiBurst triggerKey={confettiKey} />

      <div className="mx-auto max-w-2xl">
        {/* Snappy 3-Dot Progress Pill */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[
            { id: "excuse", label: "1. Kill Excuse" },
            { id: "edge", label: "2. 3s Edge Check" },
            { id: "persona", label: "3. Your Persona" },
          ].map((step) => {
            const active = stage === step.id;
            return (
              <span
                key={step.id}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider transition-all ${
                  active
                    ? "bg-[#0B1020] text-[#C8FF00] shadow-xs"
                    : "bg-white border border-[#E6E1D6] text-[#525B6D]"
                }`}
              >
                {step.label}
              </span>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* STAGE 1: DESTROY MY EXCUSE */}
          {stage === "excuse" && (
            <motion.div
              key="stage-excuse"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
                  ⚡ 30-SEC TEST YOUR NERVE
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1020]">
                  Tap your #1 real excuse 👇
                </h1>
                <p className="text-sm text-[#525B6D]">
                  No boring forms. Tap honestly and watch us roast it in 2 seconds.
                </p>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {EXCUSES.map((card) => {
                  const isSelected = selectedExcuse?.id === card.id;
                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handlePickExcuse(card)}
                      className={`text-left rounded-3xl border-2 p-5 transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#0B1020] bg-[#0B1020] text-white shadow-[0_6px_0_#F24822]"
                          : `${card.bg} text-[#0B1020] hover:shadow-md`
                      }`}
                    >
                      <div className="text-3xl mb-2.5">{card.emoji}</div>
                      <h2 className="font-display text-lg font-extrabold leading-snug">
                        {card.excuseTitle}
                      </h2>
                      <p
                        className={`text-xs mt-1 ${
                          isSelected ? "text-white/75" : "text-[#121726]/75"
                        }`}
                      >
                        {card.excuseSub}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              {/* Savage Hinglish Comeback Card */}
              <AnimatePresence>
                {selectedExcuse && (
                  <motion.div
                    key={selectedExcuse.id}
                    initial={{ opacity: 0, scale: 0.95, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="rounded-[28px] border-2 border-[#0B1020] bg-[#0B1020] p-5 sm:p-6 text-white shadow-[0_10px_0_rgba(11,16,32,0.14)] space-y-4"
                  >
                    <div className="space-y-1.5">
                      <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#C8FF00]">
                        {selectedExcuse.comebackTitle}
                      </p>
                      <p className="text-sm sm:text-base font-bold text-white/95 leading-relaxed">
                        {selectedExcuse.comebackBody}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setHoldPct(0);
                        setStage("edge");
                      }}
                      className="btn-tactile-coral w-full inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-sm sm:text-base font-extrabold text-white cursor-pointer"
                    >
                      <Zap className="h-5 w-5 text-[#C8FF00]" />
                      <span>Next: Take the 3-Sec 83m Edge Check →</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* STAGE 2: 3-SECOND EDGE CHECK SIMULATOR */}
          {stage === "edge" && (
            <motion.div
              key="stage-edge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-[32px] border-2 border-[#0B1020] bg-[#0B1020] p-5 sm:p-6 text-white shadow-[0_14px_0_rgba(11,16,32,0.14)] space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#C8FF00]">
                  ⚡ RISHIKESH 83M PLATFORM POV
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F24822]/25 border border-[#F24822] px-3 py-1 font-mono text-xs font-extrabold text-[#F24822]">
                  <Activity className={`h-3.5 w-3.5 ${isHolding ? "animate-pulse" : ""}`} />
                  <span>{bpm} BPM</span>
                </span>
              </div>

              {/* Vibrating Platform Visual */}
              <motion.div
                animate={
                  isHolding
                    ? { scale: 1.03, x: [0, -3, 3, -2, 2, 0] }
                    : { scale: 1, x: 0 }
                }
                transition={{ duration: 0.25, repeat: isHolding ? Infinity : 0 }}
                className="relative h-64 sm:h-72 w-full overflow-hidden rounded-[24px] bg-[#16203A]"
              >
                <Image
                  src="/images/rishikesh-bungee.jpg"
                  alt="Rishikesh 83m Bungee Platform"
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/50 to-[#0B1020]/15" />

                <div className="absolute bottom-4 left-4 right-4 space-y-1">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                    {isHolding
                      ? holdPct > 65
                        ? "3… 2… 1… DON'T LET GO!!"
                        : "TOES OVER THE EDGE… WIND RISING…"
                      : "FINAL COURAGE TEST"}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                    Would you actually jump off 83 meters?
                  </h2>
                </div>
              </motion.div>

              {/* Hold-to-Jump Button */}
              <div className="space-y-3">
                <button
                  type="button"
                  onMouseDown={startHold}
                  onMouseUp={cancelHold}
                  onMouseLeave={cancelHold}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    startHold();
                  }}
                  onTouchEnd={cancelHold}
                  className="relative w-full overflow-hidden rounded-2xl border-2 border-[#C8FF00] bg-white/10 py-5 px-5 text-center select-none cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <div
                    style={{ width: `${holdPct}%` }}
                    className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#F24822] to-[#C8FF00] transition-[width] duration-75"
                  />
                  <span
                    className={`relative z-10 inline-flex items-center justify-center gap-2 font-display text-base sm:text-lg font-extrabold ${
                      holdPct > 45 ? "text-[#0B1020]" : "text-white"
                    }`}
                  >
                    <Hand className="h-5 w-5" />
                    <span>
                      {isHolding
                        ? `Holding on the edge... ${holdPct}% 🔥`
                        : "HOLD 3 SECONDS TO JUMP 🔥"}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => finishEdgeCheck(false, holdPct)}
                  className="w-full inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.06] px-4 text-xs font-extrabold text-white/85 hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>🫣 Nah bro, I&apos;m Chickening Out → Unlock Safe-Mode!</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* STAGE 3: SHAREABLE COLD FEET PERSONA CARD */}
          {stage === "persona" && (
            <motion.div
              key="stage-persona"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-[32px] border-2 border-[#0B1020] bg-[#0B1020] text-white overflow-hidden shadow-[0_14px_0_rgba(11,16,32,0.14),0_28px_60px_-20px_rgba(11,16,32,0.45)]"
            >
              {/* Matched Bucketlistt Adventure Visual Banner */}
              <div className="relative h-52 sm:h-60 w-full">
                <Image
                  src={persona.exp.imageUrl}
                  alt={persona.exp.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/60 to-[#0B1020]/20" />

                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1020]/85 border border-white/15 px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#C8FF00]">
                    <Sparkles className="h-3 w-3" />
                    TRIPSYNC COURAGE CARD
                  </span>
                  <span className="rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-xs font-extrabold text-[#0B1020]">
                    {courageScore}% NERVE
                  </span>
                </div>

                <div className="absolute bottom-4 left-5 right-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                    YOUR OFFICIAL ROAST TITLE
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                    {persona.emoji} {persona.title}
                  </h2>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <p className="text-sm text-white/85 leading-relaxed">{persona.tagline}</p>

                {/* #1 Matched Bucketlistt India Adventure + 10% Lock Box */}
                <div className="rounded-2xl bg-[#C8FF00] p-4 text-[#0B1020] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider">
                      {jumped ? "🔥 YOUR FULL-SEND MATCH" : "🛡️ YOUR SAFE-MODE BUCKETLISTT MATCH"}
                    </p>
                    <p className="font-display text-xl font-extrabold mt-0.5">
                      {matchedMeta?.emoji} {persona.exp.name}
                    </p>
                    <p className="text-xs font-bold opacity-80">
                      {matchedMeta?.locationVibe} · Only 10% today to lock your slot!
                    </p>
                  </div>
                </div>

                {/* 1-Tap Post-Game Intent Pulse */}
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-xs font-extrabold text-white">
                    Would you lock a 10% slot for this now?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setPulse("yes_book_now");
                        setConfettiKey((k) => k + 1);
                        void trackEvent("booking_intent_pulse", {
                          properties: { intent: "yes_book_now", source: "solo_test_your_nerve" },
                        });
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        pulse === "yes_book_now"
                          ? "bg-[#C8FF00] text-[#0B1020]"
                          : "bg-white/10 text-white hover:bg-[#C8FF00] hover:text-[#0B1020]"
                      }`}
                    >
                      Yes, I&apos;m in! 🔥
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setPulse("still_thinking");
                        void trackEvent("booking_intent_pulse", {
                          properties: { intent: "still_thinking", source: "solo_test_your_nerve" },
                        });
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        pulse === "still_thinking"
                          ? "bg-white text-[#0B1020]"
                          : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      Still thinking 🤔
                    </button>
                  </div>
                </div>

                {/* High-Conversion CTAs */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => void handleOpenBucketlistt()}
                    className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white cursor-pointer"
                  >
                    <Flame className="h-5 w-5 text-[#C8FF00]" />
                    <span>Check Live 10% Slots on Bucketlistt →</span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </button>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Link
                      href={`/squad?trip=${encodeURIComponent(persona.exp.name)}`}
                      onClick={() => sfx.pop()}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#C8FF00] px-4 text-xs sm:text-sm font-extrabold text-[#0B1020] hover:bg-[#B5E800]"
                    >
                      <Users className="h-4 w-4" />
                      <span>Dare Squad to Beat {courageScore}%</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setStage("excuse");
                        setSelectedExcuse(null);
                        setHoldPct(0);
                        setPulse(null);
                      }}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Play Again</span>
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
