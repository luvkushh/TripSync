"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Flame,
  KeyRound,
  Pause,
  Play,
  ShieldCheck,
  Skull,
  Sparkles,
  Star,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { clearStoredFlow } from "@/lib/analytics/session";
import { sfx } from "@/lib/sound/sfx";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";

const FEATURED_TRIP_DUMPS = [
  {
    squad: "Delhi to Rishikesh Crew",
    exp: "Rishikesh 83m Bungee Jumping",
    img: "/images/rishikesh-bungee.jpg",
    roast: "🔥 Certified Ride-or-Die",
    fear: "Fear 9/10",
    caption: "2 sec before screaming my lungs out — worth every rupee!",
  },
  {
    squad: "No More 'Kal Dekhte Hain'",
    exp: "Rishikesh 16km River Rafting",
    img: "/images/rafting.jpg",
    roast: "🌊 Squad Chaos",
    fear: "Fear 4/10",
    caption: "Ganga splash hit straight on the face, best ₹120 10% lock!",
  },
  {
    squad: "Pink City Sunrise Crew",
    exp: "Jaipur Hot Air Balloon",
    img: "/images/jaipur-balloon.jpg",
    roast: "🎈 Sunrise Bucket List",
    fear: "Fear 3/10",
    caption: "Golden hour above Jaipur forts — 100/10 IG Story flex.",
  },
];

const MINI_GAMES_STRIP = [
  {
    emoji: "🪂",
    tag: "01",
    title: "Dare ya Bail?",
    description: "3s POV thrill hold + instant Safe-Mode backup if anyone bails.",
    iconBg: "bg-emerald-50 border-emerald-200/80",
    accentBar: "group-hover:border-emerald-400",
  },
  {
    emoji: "🃏",
    tag: "02",
    title: "Secret Budget Poker",
    description: "Zero money awkwardness + Bucketlistt 10% lock-today reveal.",
    iconBg: "bg-amber-50 border-amber-200/80",
    accentBar: "group-hover:border-amber-400",
  },
  {
    emoji: "😂",
    tag: "03",
    title: "Squad Roast Titles",
    description: "Crown your Ride-or-Die, 'Kal Dekhte Hain' Champ & Camera Crew.",
    iconBg: "bg-rose-50 border-rose-200/80",
    accentBar: "group-hover:border-rose-400",
  },
  {
    emoji: "📸",
    tag: "04",
    title: "Pass & Trip Dump",
    description: "Downloadable Story PNG + shared squad photo vault & Thrill Wall.",
    iconBg: "bg-sky-50 border-sky-200/80",
    accentBar: "group-hover:border-sky-400",
  },
];

export function LandingHero() {
  const router = useRouter();
  const trackedRef = useRef(false);

  const [showCodeJoin, setShowCodeJoin] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");

  const [cardIndex, setCardIndex] = useState(0);
  const [lastSwipeReaction, setLastSwipeReaction] = useState<string | null>(null);
  const [exitDirection, setExitDirection] = useState<number>(1);
  const [demoSwipesDone, setDemoSwipesDone] = useState(0);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    void trackEvent("landing_viewed", {
      properties: { path: "/" },
    });
  }, []);

  const currentExp = SAMPLE_EXPERIENCES[cardIndex % SAMPLE_EXPERIENCES.length];
  const nextExp = SAMPLE_EXPERIENCES[(cardIndex + 1) % SAMPLE_EXPERIENCES.length];
  const currentMeta = ADVENTURE_PLAY_META[currentExp.id];

  const toggleHeroVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setVideoPaused(false);
    } else {
      vid.pause();
      setVideoPaused(true);
    }
  };

  const handleMiniSwipe = (choice: "bail" | "send" | "dream") => {
    if (choice === "bail") {
      sfx.swipeLeft();
      setExitDirection(-1);
      setLastSwipeReaction(
        `💀 Bailed on ${currentExp.name.split(" ")[0]}! Safe-Mode backup: Jim Corbett Safari or 16km Rafting!`
      );
    } else if (choice === "dream") {
      sfx.dream();
      setExitDirection(1);
      setLastSwipeReaction(`⭐ Bucket list locked! Only 10% today to hold slots on Bucketlistt.`);
    } else {
      sfx.swipeRight();
      setExitDirection(1);
      setLastSwipeReaction(`🔥 FULL SEND! Dare your squad to match you in a 4-sec room.`);
    }
    setDemoSwipesDone((c) => c + 1);
    setCardIndex((prev) => (prev + 1) % SAMPLE_EXPERIENCES.length);
  };

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    if (cleaned.length < 4) {
      setJoinError("Enter a valid 6-char room code (e.g. TRP482)");
      return;
    }
    sfx.pop();
    setJoinError("");
    router.push(`/squad/${cleaned}`);
  };

  const handleStartSoloNerveTest = () => {
    sfx.pop();
    clearStoredFlow();
    void trackEvent("check_started", {
      properties: { source: "landing_hero_nerve_test_cta" },
    });
    router.push("/experience");
  };

  return (
    <main className="flex-1 overflow-x-clip">
      {/* FULL-BLEED CINEMATIC ADVENTURE VIDEO HERO */}
      <section className="relative overflow-hidden bg-[#070B14] text-white border-b border-white/10">
        {/* Background Looping HD Adventure Video */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/videos/hero-poster.jpg"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
        >
          <source src="/videos/hero-adventure.mp4" type="video/mp4" />
        </video>

        {/* Rich Multi-Layer Cinema Scrim for Crystal-Clear Typography */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B14]/92 via-[#070B14]/72 to-[#070B14]/45"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14] via-transparent to-[#070B14]/55"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#C8FF00]/15 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Copy & Focused CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6"
            >
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md px-3 py-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#C8FF00] animate-pulse" />
                <span className="text-[11px] sm:text-xs font-bold tracking-tight text-white/95 truncate">
                  Built for Bucketlistt India · Pay 10% to Lock Slots
                </span>
              </div>

              <div className="space-y-3.5 sm:space-y-4">
                <h1 className="font-display text-[32px] leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.05]">
                  Kill{" "}
                  <span className="text-[#C8FF00]">&ldquo;kal dekhte hain&rdquo;</span>
                  <br className="hidden sm:block" /> in 60 seconds.
                </h1>
                <p className="text-sm sm:text-lg text-white/80 leading-relaxed max-w-xl">
                  Open a private squad room, play 3 quick Bucketlistt adventure games, lock 10%
                  slots together, and drop all your trip photos in 1 vault.
                </p>
              </div>

              {/* Crisp Mobile-First Stacked / Desktop Inline Buttons */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    router.push("/squad");
                  }}
                  className="btn-tactile-coral w-full sm:w-auto inline-flex h-13 sm:h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#F24822] px-5 sm:px-6 text-sm sm:text-base font-extrabold text-white cursor-pointer"
                >
                  <Users className="h-4.5 w-4.5 shrink-0" />
                  <span>Start 5-Sec Squad Room</span>
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleStartSoloNerveTest}
                  className="w-full sm:w-auto inline-flex h-12 sm:h-14 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md px-5 text-sm sm:text-base font-bold text-white hover:bg-white/20 hover:border-white/40 transition-all cursor-pointer"
                >
                  <Zap className="h-4 w-4 shrink-0 text-[#C8FF00]" />
                  <span>45s Solo Check</span>
                </button>
              </div>

              {/* Clean Expandable "Have a squad code?" + Video Play/Pause Control */}
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setShowCodeJoin((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-[#C8FF00] transition-colors cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="underline underline-offset-4">Have a squad code?</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showCodeJoin ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={toggleHeroVideo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white/70 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
                >
                  {videoPaused ? (
                    <Play className="h-3 w-3 text-[#C8FF00]" />
                  ) : (
                    <Pause className="h-3 w-3 text-[#C8FF00]" />
                  )}
                  <span>{videoPaused ? "Play Reel" : "Pause Reel"}</span>
                </button>
              </div>

              <AnimatePresence>
                {showCodeJoin && (
                  <motion.form
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 4 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    onSubmit={handleQuickJoin}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-[#0B1020]/85 backdrop-blur-md p-1.5 max-w-sm shadow-xl">
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(e) => {
                          setJoinCode(e.target.value.toUpperCase());
                          if (joinError) setJoinError("");
                        }}
                        placeholder="Enter code (e.g. TRP482)"
                        maxLength={8}
                        className="flex-1 bg-transparent px-3 py-1.5 font-mono text-sm font-extrabold uppercase tracking-widest text-white placeholder:font-sans placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-white/45 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#C8FF00] px-3.5 text-xs font-extrabold text-[#0B1020] hover:bg-[#B5E800] cursor-pointer shrink-0"
                      >
                        <span>Join</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {joinError && (
                      <p className="mt-1.5 text-xs font-bold text-rose-400">{joinError}</p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Balanced Social Proof / Feature Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-4 border-t border-white/15 text-xs font-semibold text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#C8FF00]">⚡</span> Zero signup · 5-sec room
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#C8FF00]">🃏</span> Secret budget reveal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#C8FF00]">🎫</span> 10% Bucketlistt lock pass
                </span>
              </div>
            </motion.div>

            {/* Right Column: Frameless 3D-Peek Adventure Swipe Stack */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 min-w-0"
            >
              <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[375px]">
                {/* Top Minimal Floating Caption */}
                <div className="flex items-center justify-between px-1 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#C8FF00]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF00]" />
                    Swipe Dare ya Bail
                  </span>
                  <span className="font-mono text-[11px] font-bold text-white/60">
                    {(cardIndex % SAMPLE_EXPERIENCES.length) + 1} / {SAMPLE_EXPERIENCES.length}
                  </span>
                </div>

                {/* Stacked Deck Container */}
                <div className="relative h-[385px] sm:h-[440px] w-full">
                  {/* Peeking Next Card Behind (3D Stack Depth) */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-3 top-3 bottom-0 rounded-[30px] overflow-hidden border border-white/15 bg-[#0B1020] opacity-55 scale-[0.96] rotate-[2.5deg] origin-bottom shadow-2xl"
                  >
                    <Image
                      src={nextExp.imageUrl}
                      alt=""
                      fill
                      sizes="380px"
                      className="object-cover brightness-50"
                    />
                  </div>

                  {/* Active Edge-to-Edge Frameless Swipe Card */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentExp.id}
                      initial={{ opacity: 0, scale: 0.95, x: exitDirection * 24 }}
                      animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        x: exitDirection * -140,
                        rotate: exitDirection * -8,
                      }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.45}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 65) handleMiniSwipe("send");
                        else if (info.offset.x < -65) handleMiniSwipe("bail");
                      }}
                      className="absolute inset-0 overflow-hidden rounded-[30px] border border-white/20 bg-[#0B1020] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.75)] cursor-grab active:cursor-grabbing select-none"
                    >
                      <Image
                        src={currentExp.imageUrl}
                        alt={currentExp.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 400px"
                        className="object-cover"
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-[#070B14]/20" />

                      {/* Clean Single-Row Top Badges (Zero Duplication!) */}
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white border border-white/15">
                          <span>{currentMeta?.emoji ?? "🏔️"}</span>
                          <span>
                            {currentMeta?.isSafeMode
                              ? currentExp.category
                              : currentMeta?.vibeTag ?? currentExp.category}
                          </span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full backdrop-blur-md px-3 py-1 text-[11px] font-extrabold border ${
                            currentMeta?.isSafeMode
                              ? "bg-emerald-500/85 text-white border-emerald-300/40"
                              : "bg-black/65 text-[#C8FF00] border-[#C8FF00]/45"
                          }`}
                        >
                          {currentMeta?.isSafeMode
                            ? "🛡️ Safe-Mode"
                            : `⚡ Thrill ${Math.min(currentMeta?.thrillLevel ?? 4, 5)}/5`}
                        </span>
                      </div>

                      {/* Bottom Content + Integrated Floating Action Dock */}
                      <div className="absolute inset-x-0 bottom-0 p-5 space-y-4">
                        <div className="space-y-1">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00] truncate">
                            {currentMeta?.locationVibe} · {currentMeta?.durationHint}
                          </p>
                          <h2 className="font-display text-2xl font-extrabold text-white leading-tight">
                            {currentExp.name}
                          </h2>
                          <p className="text-xs text-white/80 leading-relaxed line-clamp-2">
                            {currentMeta?.darePrompt}
                          </p>
                        </div>

                        {/* Sleek Floating Glass Controls Inside Card */}
                        <div className="flex items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleMiniSwipe("bail")}
                            aria-label="Bail"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/45 backdrop-blur-md text-rose-300 hover:bg-rose-500/30 hover:border-rose-400/60 active:scale-95 transition-all cursor-pointer"
                            title="Bail"
                          >
                            <Skull className="h-4.5 w-4.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMiniSwipe("dream")}
                            aria-label="Dream"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-black/45 backdrop-blur-md text-amber-300 hover:bg-amber-400/25 hover:border-amber-300/70 active:scale-95 transition-all cursor-pointer"
                            title="Bucket List Dream"
                          >
                            <Star className="h-4.5 w-4.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMiniSwipe("send")}
                            className="flex-1 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#C8FF00] px-4 text-xs sm:text-sm font-extrabold text-[#0B1020] hover:bg-[#B5E800] active:scale-[0.98] transition-all cursor-pointer shadow-[0_6px_24px_-4px_rgba(200,255,0,0.55)]"
                          >
                            <Flame className="h-4 w-4" />
                            <span>Full Send!</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Floating Glass Reaction Toast Below Stack */}
                <div className="mt-4 flex items-center justify-between gap-2.5 rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-md px-3.5 py-2.5 min-h-[44px]">
                  <p className="text-[11px] sm:text-xs font-medium text-white/85 leading-snug">
                    {lastSwipeReaction ?? "👆 Drag card or tap Full Send to test your nerve!"}
                  </p>
                  {demoSwipesDone >= 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.win();
                        router.push("/squad");
                      }}
                      className="shrink-0 rounded-xl bg-[#F24822] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#DC3B17] cursor-pointer"
                    >
                      Play w/ Squad →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Clean 4-Card Strip + Thrill Wall Community Shortcut */}
      <section className="bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F24822]">
                HOW TRIPSYNC WORKS
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1020] mt-1">
                60-sec squad games + shared trip photo vault
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                router.push("/community");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E1D8] px-4 py-2 text-xs font-bold text-[#0B1020] shadow-2xs hover:border-[#F24822] hover:text-[#F24822] transition-colors cursor-pointer"
            >
              <span>📸 Browse Community Thrill Wall</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MINI_GAMES_STRIP.map((game) => (
              <motion.button
                key={game.tag}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  sfx.pop();
                  router.push(game.tag === "04" ? "/community" : "/squad");
                }}
                className={`group text-left rounded-2xl border border-[#E5E1D8] bg-white p-5 shadow-xs hover:shadow-lg transition-all cursor-pointer ${game.accentBar}`}
              >
                <div className="flex items-center justify-between mb-3.5">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border text-xl transition-transform group-hover:scale-105 ${game.iconBg}`}
                  >
                    {game.emoji}
                  </span>
                  <span className="rounded-full bg-[#0B1020] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#C8FF00]">
                    {game.tag === "04" ? "COMMUNITY" : `STEP ${game.tag}`}
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold text-[#0B1020]">
                  {game.title}
                </h3>
                <p className="text-xs text-[#525B6D] mt-1.5 leading-relaxed">
                  {game.description}
                </p>
              </motion.button>
            ))}
          </div>

          {/* Live Community Trip Dump Preview Strip */}
          <div className="mt-14 pt-10 border-t border-[#E5E1D8]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1020] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00]">
                  📸 COMMUNITY THRILL WALL
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1020] mt-2">
                  Real squad trip photos — steal any trip in 1 tap
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  router.push("/community");
                }}
                className="btn-tactile-navy inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0B1020] px-4 py-2.5 text-xs font-extrabold text-[#C8FF00] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>Open Thrill Wall &amp; Drop Photo →</span>
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              {FEATURED_TRIP_DUMPS.map((item) => (
                <div
                  key={item.exp}
                  className="group overflow-hidden rounded-3xl border border-[#E5E1D8] bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                >
                  <div className="relative h-52 w-full bg-[#0B1020] overflow-hidden">
                    <Image
                      src={item.img}
                      alt={item.exp}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/30 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-[#0B1020]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-extrabold text-[#C8FF00] border border-white/10">
                        {item.roast}
                      </span>
                      <span className="rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0B1020]">
                        {item.fear}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <p className="font-display text-base font-extrabold text-white leading-snug">
                        {item.exp}
                      </p>
                      <p className="text-[11px] font-medium text-white/75">{item.squad}</p>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                    <p className="text-xs font-medium text-[#374151] leading-relaxed">
                      &ldquo;{item.caption}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        router.push(`/squad?trip=${encodeURIComponent(item.exp)}`);
                      }}
                      className="w-full inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B1020] text-xs font-extrabold text-[#C8FF00] hover:bg-[#16203A] transition-colors cursor-pointer"
                    >
                      <span>Steal This Trip for My Squad →</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ALL 6 REAL BUCKETLISTT INDIA ADVENTURES EXPLORER */}
      <section className="bg-white border-y border-[#E5E1D8]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
                🏔️ BUCKETLISTT INDIA LINEUP
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B1020]">
                6 real India thrills — lock any slot for 10% today
              </h2>
              <p className="text-sm text-[#525B6D] max-w-xl">
                High-adrenaline icons paired with zero-panic Safe-Mode classics so nobody in your
                group gets left behind.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartSoloNerveTest}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#0B1020]/20 bg-[#FAF9F6] px-4 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] transition-colors cursor-pointer"
            >
              <span>Run 45s Solo Check →</span>
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_EXPERIENCES.map((exp) => {
              const meta = ADVENTURE_PLAY_META[exp.id];
              return (
                <div
                  key={exp.id}
                  className="group overflow-hidden rounded-3xl border border-[#E5E1D8] bg-[#FAF9F6] hover:border-[#0B1020] hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative h-52 w-full bg-[#0B1020] overflow-hidden">
                    <Image
                      src={exp.imageUrl}
                      alt={exp.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/35 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#0B1020]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-extrabold text-white border border-white/10">
                        {meta?.emoji} {meta?.vibeTag}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          meta?.isSafeMode
                            ? "bg-emerald-400 text-[#0B1020]"
                            : "bg-[#C8FF00] text-[#0B1020]"
                        }`}
                      >
                        {meta?.isSafeMode ? "🛡️ Safe-Mode" : `⚡ Thrill ${meta?.thrillLevel}/5`}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00]">
                        {meta?.locationVibe} · {meta?.durationHint}
                      </p>
                      <h3 className="font-display text-lg font-extrabold text-white leading-snug">
                        {exp.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-xs text-[#525B6D] leading-relaxed">{exp.description}</p>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E1D8]">
                      <span className="font-mono text-[10px] font-extrabold text-[#F24822]">
                        ⚡ 10% Lock · Pay rest at venue
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.pop();
                          router.push(`/squad?trip=${encodeURIComponent(exp.name)}`);
                        }}
                        className="rounded-lg bg-[#0B1020] px-3 py-1.5 text-[11px] font-extrabold text-[#C8FF00] hover:bg-[#16203A] cursor-pointer shrink-0"
                      >
                        Vote w/ Squad →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: DEAD WHATSAPP CHAT VS 60-SEC TRIPSYNC PASS */}
      <section className="bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E1D8] px-3.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#F24822]">
              ✨ WHY IT ACTUALLY WORKS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1020]">
              From 147 unread WhatsApp messages to a locked 10% slot.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Before: Dead Group Chat */}
            <div className="rounded-[30px] border border-[#E5E1D8] bg-white p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-extrabold text-rose-700">
                💀 The Old WhatsApp Loop
              </div>
              <div className="space-y-3">
                {[
                  { who: "Rohan", msg: "Bro Rishikesh Bungee chalein this weekend? 🪂" },
                  { who: "Kabir", msg: "Kitna kharcha aayega yaar… month end hai 💸" },
                  { who: "Priya", msg: "83m se mujhe darr lagta hai, main nahi aaungi 🫣" },
                  { who: "Aarav", msg: "Chalo kal dekhte hain… (plan dies forever)" },
                ].map((chat) => (
                  <div
                    key={chat.who}
                    className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] px-4 py-3 text-sm"
                  >
                    <span className="font-extrabold text-[#0B1020]">{chat.who}: </span>
                    <span className="text-[#525B6D]">{chat.msg}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* After: TripSync x Bucketlistt */}
            <div className="rounded-[30px] border-2 border-[#0B1020] bg-[#0B1020] p-6 sm:p-8 text-white space-y-5 shadow-[0_14px_40px_-18px_rgba(11,16,32,0.45)]">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-3 py-1 text-xs font-extrabold text-[#0B1020]">
                🔥 The 60-Second TripSync Fix
              </div>

              <div className="space-y-3.5">
                <div className="flex items-start gap-3 rounded-2xl bg-white/[0.07] border border-white/10 p-4">
                  <Wallet className="h-5 w-5 text-[#C8FF00] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-extrabold text-white">
                      Secret Budget Poker + 10% Bucketlistt Lock
                    </p>
                    <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                      Nobody exposes their personal budget — and you only pay 10% today to lock
                      slots, paying the rest when you reach!
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-white/[0.07] border border-white/10 p-4">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-extrabold text-white">
                      Instant Safe-Mode Pivot (Zero Dead Ends)
                    </p>
                    <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                      Bail on 83m Bungee? We immediately match your crew with 16km Ganga Rafting or
                      Jim Corbett Jungle Safari.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-white/[0.07] border border-white/10 p-4">
                  <CheckCircle2 className="h-5 w-5 text-[#F24822] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-extrabold text-white">
                      Roast Titles + Downloadable Story Boarding Pass
                    </p>
                    <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                      Crown your &ldquo;Certified Ride-or-Die&rdquo; &amp; &ldquo;Camera Crew
                      Only&rdquo;, seal a Pinky Promise, and drop trip photos in 1 shared vault!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: HIGH-ENERGY CLOSING LAUNCH BANNER */}
          <div className="relative overflow-hidden rounded-[32px] bg-[#0B1020] border-2 border-[#0B1020] p-7 sm:p-12 text-white">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#F24822]/25 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-[#C8FF00]/15 blur-3xl"
            />

            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase tracking-widest text-[#C8FF00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  NO SIGNUP · WORKS ON ANY PHONE
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                  Ready to turn &ldquo;someday&rdquo; into this weekend?
                </h2>
                <p className="text-sm text-white/75">
                  Open a private room in 5 seconds or jump straight to live 10% slots on
                  Bucketlistt India.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    router.push("/squad");
                  }}
                  className="btn-tactile-coral w-full sm:w-auto inline-flex h-13 sm:h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-5 sm:px-6 text-sm sm:text-base font-extrabold text-white cursor-pointer"
                >
                  <Users className="h-4.5 w-4.5 shrink-0" />
                  <span>Start 5-Sec Squad Room</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    sfx.win();
                    const handoff = buildBucketlisttHandoffTarget(
                      undefined,
                      "landing_bottom_cta"
                    );
                    await trackEvent("bucketlistt_click", {
                      properties: {
                        source: "landing_bottom_cta",
                        team_tag: handoff.campaignTag,
                      },
                    });
                    if (handoff.destinationUrl) {
                      window.open(handoff.destinationUrl, "_blank", "noopener,noreferrer");
                    }
                  }}
                  className="w-full sm:w-auto inline-flex h-13 sm:h-14 items-center justify-center gap-2 rounded-2xl bg-[#C8FF00] px-5 text-sm font-extrabold text-[#0B1020] hover:bg-[#B5E800] cursor-pointer"
                >
                  <span>Check 10% Slots on Bucketlistt</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
