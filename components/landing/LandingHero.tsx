"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Flame,
  KeyRound,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { AdventureExplorerSection } from "@/components/landing/AdventureExplorerSection";
import { SquadFlowShowcase } from "@/components/landing/SquadFlowShowcase";
import { trackEvent } from "@/lib/analytics/client";
import { createSquadRoomApi, postSquadActionApi } from "@/lib/squad/client";
import { sfx } from "@/lib/sound/sfx";

export function LandingHero() {
  const router = useRouter();
  const trackedRef = useRef(false);

  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [launchingDemo, setLaunchingDemo] = useState(false);

  // Interactive Hero Adventure Deck
  const [cardIndex, setCardIndex] = useState(0);
  const [lastSwipeReaction, setLastSwipeReaction] = useState<string | null>(null);
  const [exitDirection, setExitDirection] = useState<number>(1);
  const [demoSwipesDone, setDemoSwipesDone] = useState(0);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    void trackEvent("landing_viewed", {
      properties: { path: "/" },
    });
  }, []);

  const currentExp = SAMPLE_EXPERIENCES[cardIndex % SAMPLE_EXPERIENCES.length];
  const currentMeta = ADVENTURE_PLAY_META[currentExp.id];

  const handleMiniSwipe = (choice: "bail" | "send" | "dream") => {
    if (choice === "bail") {
      sfx.swipeLeft();
      setExitDirection(-1);
      setLastSwipeReaction(
        `Passed on ${currentExp.name.split(" ")[0]} — Safe-Mode recommends Rafting or Corbett Safari.`
      );
    } else if (choice === "dream") {
      sfx.dream();
      setExitDirection(1);
      setLastSwipeReaction(
        `Saved ${currentExp.name.split(" ")[0]} to Bucket List · Hold slots with 10% on Bucketlistt.`
      );
    } else {
      sfx.swipeRight();
      setExitDirection(1);
      setLastSwipeReaction(
        `Full Send on ${currentExp.name.split(" ")[0]} — invite your squad to see who matches!`
      );
    }
    setDemoSwipesDone((c) => c + 1);
    setCardIndex((prev) => (prev + 1) % SAMPLE_EXPERIENCES.length);
  };

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    if (cleaned.length < 4) {
      setJoinError("Enter a valid room code (e.g. TRP482)");
      return;
    }
    sfx.pop();
    setJoinError("");
    router.push(`/squad/${cleaned}`);
  };

  const handleLaunchInstantDemo = async () => {
    if (launchingDemo) return;
    setLaunchingDemo(true);
    sfx.win();
    try {
      const { room } = await createSquadRoomApi({
        tripName: "Rishikesh Weekend Crew",
        hostName: "You",
        avatar: "🦊",
        vibeTitle: "Ride-or-Die",
        color: "#FFE6C7",
      });
      await postSquadActionApi(room.code, { action: "add_demo_squad" });
      router.push(`/squad/${room.code}`);
    } catch {
      router.push("/squad");
      setLaunchingDemo(false);
    }
  };

  return (
    <main className="flex-1 overflow-x-clip">
      {/* SECTION 1: Full-Bleed Cinematic Obsidian Hero */}
      <section className="relative min-h-[calc(100dvh-72px)] flex flex-col justify-between bg-[#070B14] text-white overflow-hidden">
        {/* Dynamic Ambient Adventure Photography Backdrop */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentExp.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.34, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute inset-0"
          >
            <Image
              src={currentExp.imageUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Deep atmospheric vignette + subtle lime glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070B14]/85 via-[#070B14]/70 to-[#070B14]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#070B14]/75 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-[#C8FF00]/12 blur-[130px]"
        />

        {/* Hero Main Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8 my-auto">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Editorial Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-md px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C8FF00]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/90">
                  ColdFeet by TripSync · Built for Bucketlistt India
                </span>
              </div>

              <div className="space-y-5">
                <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[64px] lg:leading-[1.02]">
                  Stop letting epic adventures die in{" "}
                  <span className="text-[#C8FF00]">group chat.</span>
                </h1>
                <p className="text-base sm:text-xl text-white/75 leading-relaxed max-w-2xl">
                  Launch a private 5-second Squad Room. Match Bucketlistt India adventures, align on
                  budget privately, surface hidden fears anonymously, and walk out with a locked
                  plan.
                </p>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    router.push("/squad");
                  }}
                  className="btn-tactile-coral inline-flex h-14 items-center justify-between sm:justify-center gap-3 rounded-2xl bg-[#FF4D2A] px-7 text-base font-extrabold text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Create a Private Squad Room
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  disabled={launchingDemo}
                  onClick={() => void handleLaunchInstantDemo()}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.07] backdrop-blur-md px-6 text-sm sm:text-base font-bold text-white hover:bg-white/[0.14] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {launchingDemo ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#C8FF00]" />
                      <span>Launching Demo Squad...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-[#C8FF00]" />
                      <span>Try Live Demo Room</span>
                    </>
                  )}
                </button>
              </div>

              {/* Inline Glassmorphic Join Room Code Bar */}
              <div className="max-w-md space-y-1.5">
                <form
                  onSubmit={handleQuickJoin}
                  className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-1.5 focus-within:border-[#C8FF00]/60 transition-colors"
                >
                  <div className="flex flex-1 items-center gap-2.5 pl-3">
                    <KeyRound className="h-4 w-4 text-white/50 shrink-0" />
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => {
                        setJoinCode(e.target.value.toUpperCase());
                        if (joinError) setJoinError("");
                      }}
                      placeholder="Have a squad code? e.g. TRP482"
                      maxLength={8}
                      className="w-full bg-transparent py-2 font-mono text-sm font-semibold uppercase tracking-wider text-white placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-white/45 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#C8FF00] px-4 text-xs font-extrabold text-[#070B14] hover:bg-[#B5E800] transition-colors cursor-pointer shrink-0"
                  >
                    <span>Join</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
                {joinError && (
                  <p className="text-xs font-semibold text-rose-400 pl-2">{joinError}</p>
                )}
              </div>

              {/* Clean Trust Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-white/60">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#C8FF00]" />
                  No signup required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-[#C8FF00]" />
                  Strictly adventures (no hotel/flight bloat)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#C8FF00]" />
                  Works for 2–8 friends on day one
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Glassmorphic Adventure Deck */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="mx-auto max-w-md rounded-[30px] border border-white/15 bg-[#0D1426]/90 backdrop-blur-xl p-4 sm:p-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]">
                {/* Deck Header */}
                <div className="flex items-center justify-between gap-2 pb-3.5 px-1">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                      Interactive Preview · Dare ya Bail
                    </p>
                    <p className="text-xs text-white/65 mt-0.5">
                      Drag or tap to test your squad&apos;s reaction
                    </p>
                  </div>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-white/80">
                    {(cardIndex % SAMPLE_EXPERIENCES.length) + 1}/{SAMPLE_EXPERIENCES.length}
                  </span>
                </div>

                {/* Swipeable Photo Card */}
                <div className="relative h-[320px] sm:h-[340px] w-full overflow-hidden rounded-[22px] bg-[#121C32]">
                  <AnimatePresence mode="wait" custom={exitDirection}>
                    <motion.div
                      key={currentExp.id}
                      initial={{ opacity: 0, scale: 0.95, x: exitDirection * 24 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        x: exitDirection * -110,
                        rotate: exitDirection * -6,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.45}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 65) handleMiniSwipe("send");
                        else if (info.offset.x < -65) handleMiniSwipe("bail");
                      }}
                      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
                    >
                      <Image
                        src={currentExp.imageUrl}
                        alt={currentExp.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        className="object-cover"
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#070B14]/80 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-semibold text-white">
                          <MapPin className="h-3.5 w-3.5 text-[#C8FF00]" />
                          {currentMeta?.locationVibe}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            currentMeta?.isSafeMode
                              ? "bg-[#C8FF00] text-[#070B14]"
                              : "bg-[#FF4D2A] text-white"
                          }`}
                        >
                          {currentMeta?.isSafeMode ? "Safe-Mode" : "High Thrill"}
                        </span>
                      </div>

                      {/* Bottom Info */}
                      <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00]">
                          {currentMeta?.durationHint} · {currentMeta?.lockPriceHint}
                        </p>
                        <h2 className="font-display text-2xl font-extrabold text-white leading-tight">
                          {currentExp.name}
                        </h2>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {currentMeta?.darePrompt}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("bail")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] py-3 text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:border-rose-400/40 active:scale-95 transition-all cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    <span>Bail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("dream")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/25 bg-amber-400/10 py-3 text-xs font-bold text-amber-200 hover:bg-amber-400/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <Star className="h-4 w-4" />
                    <span>Bucket List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("send")}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#C8FF00] py-3 text-xs font-extrabold text-[#070B14] hover:bg-[#B5E800] active:scale-95 transition-all cursor-pointer"
                  >
                    <Flame className="h-4 w-4" />
                    <span>Full Send</span>
                  </button>
                </div>

                {/* Feedback Strip */}
                <div className="mt-3.5 min-h-[44px] flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                  <p className="text-xs text-white/80 leading-snug">
                    {lastSwipeReaction ?? "Swipe left or right to preview all 6 India adventures."}
                  </p>
                  {demoSwipesDone >= 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        router.push("/squad");
                      }}
                      className="shrink-0 rounded-lg bg-[#C8FF00] px-2.5 py-1.5 text-[11px] font-extrabold text-[#070B14] hover:bg-[#B5E800] cursor-pointer"
                    >
                      Sync Squad →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Live Destination Strip */}
        <div className="relative z-10 border-t border-white/10 bg-[#070B14]/75 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center gap-4 overflow-x-auto no-scrollbar">
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/45 shrink-0">
              FEATURED INDIA HUBS
            </span>
            <div className="flex items-center gap-3">
              {SAMPLE_EXPERIENCES.map((exp, idx) => {
                const active = idx === cardIndex % SAMPLE_EXPERIENCES.length;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setCardIndex(idx);
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[#C8FF00] text-[#070B14]"
                        : "border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/25"
                    }`}
                  >
                    {exp.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Full Interactive India Adventure Explorer */}
      <AdventureExplorerSection />

      {/* SECTION 3 & 4: Interactive Squad Room Architecture + Why Group Plans Stall */}
      <SquadFlowShowcase />

      {/* SECTION 5: Full-Bleed Cinematic Closing CTA */}
      <section className="relative bg-[#F8F7F4] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[36px] bg-[#070B14] text-white shadow-2xl">
            <Image
              src="/images/tehri-paragliding.jpg"
              alt="Tehri Lake Paragliding"
              fill
              sizes="100vw"
              className="object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#070B14]/85 to-[#070B14]/40" />

            <div className="relative z-10 p-8 sm:p-14 lg:p-16 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#C8FF00]">
                  5-Second Setup · Zero Signup
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05]">
                  Ready to move your group out of chat and onto the ledge?
                </h2>
                <p className="text-base text-white/75 max-w-xl leading-relaxed">
                  Create a private room, drop the link in WhatsApp, and let TripSync settle the
                  adventure, hidden budget, comfort checks, and weekend in under 60 seconds.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    router.push("/squad");
                  }}
                  className="btn-tactile-lime w-full inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#C8FF00] px-7 text-base font-extrabold text-[#070B14] cursor-pointer"
                >
                  <Users className="h-5 w-5" />
                  <span>Create a Private Squad Room</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={launchingDemo}
                  onClick={() => void handleLaunchInstantDemo()}
                  className="w-full inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md px-6 text-sm font-bold text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#C8FF00]" />
                  <span>{launchingDemo ? "Launching..." : "Open Instant Demo Room (3 Friends)"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
