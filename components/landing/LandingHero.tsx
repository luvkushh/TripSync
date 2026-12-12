"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  Flame,
  Gamepad2,
  KeyRound,
  Skull,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { clearStoredFlow } from "@/lib/analytics/session";
import { sfx } from "@/lib/sound/sfx";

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
    bg: "bg-[#DCFCE7] border-[#4ADE80]",
  },
  {
    emoji: "🃏",
    tag: "02",
    title: "Secret Budget Poker",
    description: "Zero money awkwardness + Bucketlistt 10% lock-today reveal.",
    bg: "bg-[#FEF3C7] border-[#FACC15]",
  },
  {
    emoji: "😂",
    tag: "03",
    title: "Squad Roast Titles",
    description: "Crown your Ride-or-Die, 'Kal Dekhte Hain' Champ & Camera Crew.",
    bg: "bg-[#FCE7F3] border-[#F472B6]",
  },
  {
    emoji: "📸",
    tag: "04",
    title: "Pass & Trip Dump",
    description: "Downloadable Story PNG + shared squad photo vault & Thrill Wall.",
    bg: "bg-[#DBEAFE] border-[#60A5FA]",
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
      <section className="relative bg-adventure-dots border-b border-[#E6E1D6]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#C8FF00]/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-60 w-60 rounded-full bg-[#F24822]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left Copy & 2 Focused CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0B1020]/15 bg-white px-3.5 py-1.5 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#F24822]" />
                <span className="text-xs font-extrabold tracking-tight text-[#0B1020]">
                  Built for Bucketlistt India · Pay 10% to Lock Slots
                </span>
              </div>

              <div className="space-y-3.5">
                <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#0B1020] sm:text-5xl lg:text-[56px] lg:leading-[1.03]">
                  Kill{" "}
                  <span className="relative inline-block">
                    <span className="relative z-10">&ldquo;kal dekhte hain&rdquo;</span>
                    <span
                      aria-hidden
                      className="absolute bottom-1 left-0 right-0 h-3.5 -rotate-1 rounded-full bg-[#C8FF00] -z-0"
                    />
                  </span>{" "}
                  in 60 seconds.
                </h1>
                <p className="text-base sm:text-lg text-[#525B6D] leading-relaxed max-w-lg">
                  Open a private squad room, play 3 quick Bucketlistt adventure games, lock 10%
                  slots, and drop all your trip photos in 1 vault.
                </p>
              </div>

              {/* Strictly 2 Main Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    router.push("/squad");
                  }}
                  className="btn-tactile-coral inline-flex h-14 items-center justify-between sm:justify-center gap-3 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Start 5-Sec Squad Room
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleStartSoloNerveTest}
                  className="btn-tactile-white inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-[#0B1020]/15 bg-white px-5 text-sm font-extrabold text-[#0B1020] cursor-pointer"
                >
                  <Zap className="h-4 w-4 text-[#F24822]" />
                  <span>30s Test Your Nerve</span>
                </button>
              </div>

              {/* Clean Expandable "Have a squad code?" Link */}
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setShowCodeJoin((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1020]/80 hover:text-[#F24822] transition-colors cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="underline underline-offset-4">Have a squad code?</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showCodeJoin ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {showCodeJoin && (
                    <motion.form
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 10 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      onSubmit={handleQuickJoin}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center gap-2 rounded-2xl border-2 border-[#0B1020] bg-white p-1.5 max-w-sm">
                        <input
                          type="text"
                          value={joinCode}
                          onChange={(e) => {
                            setJoinCode(e.target.value.toUpperCase());
                            if (joinError) setJoinError("");
                          }}
                          placeholder="Enter code (e.g. TRP482)"
                          maxLength={8}
                          className="flex-1 bg-transparent px-3 py-1.5 font-mono text-sm font-extrabold uppercase tracking-widest text-[#0B1020] placeholder:font-sans placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-[#8A92A3] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0B1020] px-3.5 text-xs font-extrabold text-[#C8FF00] hover:bg-[#16203A] cursor-pointer shrink-0"
                        >
                          <span>Join</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {joinError && (
                        <p className="mt-1.5 text-xs font-bold text-[#F24822]">{joinError}</p>
                      )}
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Right Column: Clean Interactive Bucketlistt Preview Swipe Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="mx-auto max-w-md rounded-[30px] border-2 border-[#0B1020] bg-[#0B1020] p-4 text-white shadow-[0_12px_0_rgba(11,16,32,0.14),0_26px_54px_-20px_rgba(11,16,32,0.45)]">
                <div className="flex items-center justify-between gap-2 pb-3 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00] text-[#0B1020]">
                      <Gamepad2 className="h-4 w-4" />
                    </span>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C8FF00] truncate">
                      Try Dare ya Bail? · India
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white/80">
                    {(cardIndex % SAMPLE_EXPERIENCES.length) + 1}/{SAMPLE_EXPERIENCES.length}
                  </span>
                </div>

                <div className="relative h-[320px] sm:h-[340px] w-full overflow-hidden rounded-[22px] bg-[#16203A]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentExp.id}
                      initial={{ opacity: 0, scale: 0.95, x: exitDirection * 25 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        scale: 0.9,
                        x: exitDirection * -120,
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
                      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
                    >
                      <Image
                        src={currentExp.imageUrl}
                        alt={currentExp.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 440px"
                        className="object-cover"
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/60 to-[#0B1020]/15" />

                      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1020]/85 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white border border-white/15">
                          <span>{currentMeta?.emoji ?? "🏔️"}</span>
                          <span>{currentMeta?.vibeTag ?? currentExp.category}</span>
                        </span>
                        <span className="rounded-full bg-[#C8FF00] px-2.5 py-1 text-[10px] font-extrabold text-[#0B1020]">
                          {currentMeta?.isSafeMode
                            ? "🛡️ Safe-Mode"
                            : `Thrill ${"⚡".repeat(Math.min(currentMeta?.thrillLevel ?? 3, 5))}`}
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-3.5 right-3.5 space-y-1">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00] truncate">
                          {currentMeta?.locationVibe} · {currentMeta?.durationHint}
                        </p>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug line-clamp-2">
                          {currentExp.name}
                        </h2>
                        <p className="text-xs text-white/85 leading-snug line-clamp-2">
                          {currentMeta?.darePrompt}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("bail")}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 py-3 text-xs font-extrabold text-rose-300 hover:bg-rose-500/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <Skull className="h-4 w-4" />
                    <span>Bail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("dream")}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/30 bg-amber-400/15 py-3 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Star className="h-4 w-4" />
                    <span>Dream</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMiniSwipe("send")}
                    className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#C8FF00] py-3 text-xs font-extrabold text-[#0B1020] hover:bg-[#B5E800] active:scale-95 transition-all cursor-pointer shadow-[0_3px_0_#8DB700]"
                  >
                    <Flame className="h-4 w-4" />
                    <span>Full Send!</span>
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-white/[0.07] border border-white/10 px-3.5 py-2.5 min-h-[44px]">
                  <p className="text-xs font-medium text-white/85 leading-snug">
                    {lastSwipeReaction ?? "👆 Swipe card or tap Full Send to test your nerve!"}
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

      {/* Compact 4-Card Strip + Thrill Wall Community Shortcut */}
      <section className="bg-[#FAF9F6]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1020]">
              60-sec squad games + shared trip photo vault
            </h2>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                router.push("/community");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border-2 border-[#0B1020]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#0B1020] hover:border-[#F24822] hover:text-[#F24822] transition-colors cursor-pointer"
            >
              <span>📸 Browse Community Thrill Wall</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {MINI_GAMES_STRIP.map((game) => (
              <motion.button
                key={game.tag}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  sfx.pop();
                  router.push(game.tag === "04" ? "/community" : "/squad");
                }}
                className={`text-left rounded-3xl border-2 p-4 transition-shadow hover:shadow-md cursor-pointer ${game.bg}`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-xl shadow-2xs">
                    {game.emoji}
                  </span>
                  <span className="rounded-full bg-[#0B1020] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#C8FF00]">
                    {game.tag === "04" ? "COMMUNITY" : `STEP ${game.tag}`}
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold text-[#0B1020]">
                  {game.title}
                </h3>
                <p className="text-xs text-[#121726]/80 mt-1 leading-relaxed">
                  {game.description}
                </p>
              </motion.button>
            ))}
          </div>

          {/* Live Community Trip Dump Preview Strip */}
          <div className="mt-10 pt-8 border-t border-[#E6E1D6]">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1020] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#C8FF00]">
                  📸 NEW · COMMUNITY THRILL WALL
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
                className="btn-tactile-navy inline-flex h-11 items-center gap-2 rounded-xl bg-[#0B1020] px-4 text-xs font-extrabold text-[#C8FF00] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>Open Full Thrill Wall &amp; Drop Photo →</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {FEATURED_TRIP_DUMPS.map((item) => (
                <div
                  key={item.exp}
                  className="overflow-hidden rounded-[26px] border-2 border-[#0B1020] bg-white shadow-[0_6px_0_rgba(11,16,32,0.08)] flex flex-col"
                >
                  <div className="relative h-48 w-full bg-[#0B1020]">
                    <Image
                      src={item.img}
                      alt={item.exp}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/30 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-[#0B1020]/85 px-2.5 py-0.5 text-[10px] font-extrabold text-[#C8FF00]">
                        {item.roast}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B1020]">
                        {item.fear}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="font-display text-base font-extrabold text-white leading-snug">
                        {item.exp}
                      </p>
                      <p className="text-[11px] font-semibold text-white/75">{item.squad}</p>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <p className="text-xs font-semibold text-[#121726] leading-snug">
                      &ldquo;{item.caption}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        router.push(`/squad?trip=${encodeURIComponent(item.exp)}`);
                      }}
                      className="w-full inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#C8FF00] border border-[#0B1020] text-xs font-extrabold text-[#0B1020] hover:bg-[#B5E800] cursor-pointer"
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
    </main>
  );
}
