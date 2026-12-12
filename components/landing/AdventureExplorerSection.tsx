"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Hand,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { BucketlisttHandoffCard } from "@/components/receipt/BucketlisttHandoffCard";
import { sfx } from "@/lib/sound/sfx";
import type { Experience } from "@/types";

type FilterId = "All" | "High Thrill" | "Safe-Mode" | "Heights" | "Water" | "Air" | "Wildlife";

const FILTERS: FilterId[] = [
  "All",
  "High Thrill",
  "Safe-Mode",
  "Heights",
  "Water",
  "Air",
  "Wildlife",
];

export function AdventureExplorerSection() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterId>("All");
  const [selectedExp, setSelectedExp] = useState<Experience | null>(null);

  // 3-second Hold-to-Feel-POV state inside Dossier Modal
  const [povProgress, setPovProgress] = useState(0);
  const [povCompleted, setPovCompleted] = useState(false);
  const povTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setPovProgress(0);
    setPovCompleted(false);
    if (povTimerRef.current) clearInterval(povTimerRef.current);
  }, [selectedExp?.id]);

  useEffect(() => {
    return () => {
      if (povTimerRef.current) clearInterval(povTimerRef.current);
    };
  }, []);

  const startPovHold = () => {
    if (povCompleted) return;
    const start = Date.now();
    const duration = 2200;
    povTimerRef.current = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setPovProgress(pct);
      if (pct >= 100) {
        if (povTimerRef.current) clearInterval(povTimerRef.current);
        setPovCompleted(true);
        sfx.win();
      }
    }, 35);
  };

  const cancelPovHold = () => {
    if (povTimerRef.current) clearInterval(povTimerRef.current);
    if (!povCompleted) setPovProgress(0);
  };

  const filtered = SAMPLE_EXPERIENCES.filter((exp) => {
    const meta = ADVENTURE_PLAY_META[exp.id];
    if (activeFilter === "All") return true;
    if (activeFilter === "High Thrill") return Boolean(meta?.isHighThrill);
    if (activeFilter === "Safe-Mode") return Boolean(meta?.isSafeMode);
    return exp.category === activeFilter;
  });

  const selectedMeta = selectedExp ? ADVENTURE_PLAY_META[selectedExp.id] : null;
  const backupExp = selectedMeta
    ? SAMPLE_EXPERIENCES.find((e) => e.id === selectedMeta.safeModeBackupId)
    : null;

  return (
    <section
      id="adventures"
      className="relative bg-[#F8F7F4] py-20 sm:py-28 border-b border-[#E5E1D8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A]">
              <Compass className="h-3.5 w-3.5 text-[#FF4D2A]" />
              <span>Curated Bucketlistt India Experiences</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.06]">
              Explore real adventures before your squad argues about them.
            </h2>
            <p className="text-base sm:text-lg text-[#525B6D] leading-relaxed">
              Inspect any experience to see what usually causes cold feet, preview the 3-second POV
              rush, or swap in a Safe-Mode backup for nervous friends.
            </p>
          </div>

          {/* Filter Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Filter India adventures"
          >
            {FILTERS.map((f) => {
              const active = activeFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    sfx.pop();
                    setActiveFilter(f);
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0B1221] text-[#C8FF00] shadow-sm"
                      : "border border-[#E5E1D8] bg-white text-[#525B6D] hover:border-[#0B1221]/30 hover:text-[#0F172A]"
                  }`}
                >
                  {f === "Safe-Mode" ? "Safe-Mode Friendly" : f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Large Editorial Photo Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exp, idx) => {
            const meta = ADVENTURE_PLAY_META[exp.id];
            const isHeroWide = activeFilter === "All" && idx === 0;
            return (
              <motion.article
                key={exp.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onClick={() => {
                  sfx.pop();
                  setSelectedExp(exp);
                }}
                className={`group relative overflow-hidden rounded-[28px] bg-[#0B1221] text-white cursor-pointer border border-[#0B1221]/10 shadow-[0_20px_50px_-24px_rgba(11,18,33,0.35)] ${
                  isHeroWide ? "md:col-span-2 lg:col-span-2 min-h-[420px]" : "min-h-[420px]"
                }`}
              >
                <Image
                  src={exp.imageUrl}
                  alt={exp.name}
                  fill
                  sizes={
                    isHeroWide
                      ? "(max-width: 1024px) 100vw, 66vw"
                      : "(max-width: 768px) 100vw, 33vw"
                  }
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Cinematic dark vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-[#070B14]/15" />

                {/* Top Meta Row */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#070B14]/75 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-semibold text-white">
                      <MapPin className="h-3.5 w-3.5 text-[#C8FF00]" />
                      <span>{meta?.locationVibe ?? exp.category}</span>
                    </span>
                    {meta?.isSafeMode && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C8FF00] px-2.5 py-1 text-[11px] font-bold text-[#070B14]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Safe-Mode
                      </span>
                    )}
                  </div>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-white transition-all group-hover:bg-[#C8FF00] group-hover:text-[#070B14] group-hover:border-[#C8FF00]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                {/* Bottom Editorial Copy */}
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-white/70">
                    <span>{meta?.coordinates}</span>
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#C8FF00]" />
                      {meta?.durationHint}
                    </span>
                  </div>

                  <h3
                    className={`font-display font-extrabold tracking-tight text-white leading-tight ${
                      isHeroWide ? "text-2xl sm:text-4xl" : "text-2xl"
                    }`}
                  >
                    {exp.name}
                  </h3>

                  <p className="text-sm text-white/75 line-clamp-2 max-w-xl leading-relaxed">
                    {exp.description}
                  </p>

                  {/* Thrill Meter & Slot Lock Footer */}
                  <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                        Thrill
                      </span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={`h-1.5 w-4 rounded-full ${
                              i < (meta?.thrillLevel ?? 3)
                                ? "bg-[#C8FF00]"
                                : "bg-white/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <span className="text-xs font-semibold text-[#C8FF00] inline-flex items-center gap-1">
                      <span>Inspect Dossier &amp; POV</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Rich Adventure Dossier Modal */}
      <AnimatePresence>
        {selectedExp && selectedMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#070B14]/75 backdrop-blur-md p-0 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedExp(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] bg-[#F8F7F4] border border-[#E5E1D8] shadow-2xl"
            >
              {/* Hero Photo Banner */}
              <div className="relative h-60 sm:h-72 w-full bg-[#070B14]">
                <Image
                  src={selectedExp.imageUrl}
                  alt={selectedExp.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-transparent" />

                <button
                  type="button"
                  onClick={() => setSelectedExp(null)}
                  aria-label="Close adventure dossier"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#070B14]/70 backdrop-blur-md border border-white/20 text-white hover:bg-white hover:text-[#070B14] transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="absolute bottom-5 left-6 right-6 text-white space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[11px] font-bold text-[#070B14]">
                      {selectedMeta.vibeTag}
                    </span>
                    <span className="rounded-full bg-white/15 backdrop-blur-md px-3 py-1 font-mono text-[11px] text-white">
                      {selectedMeta.coordinates}
                    </span>
                    <span className="rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-xs font-medium text-white">
                      {selectedMeta.lockPriceHint}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
                    {selectedExp.name}
                  </h3>
                </div>
              </div>

              {/* Dossier Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <p className="text-sm sm:text-base text-[#525B6D] leading-relaxed">
                  {selectedExp.description}
                </p>

                {/* Interactive Hold-for-POV Adrenaline Simulator */}
                <div className="rounded-2xl bg-[#0B1221] p-5 text-white space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00] inline-flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5" />
                      3-Second POV Gut Check
                    </span>
                    <span className="text-xs text-white/60">
                      Test if your stomach flips before texting the group
                    </span>
                  </div>

                  {povCompleted ? (
                    <div className="rounded-xl bg-[#C8FF00] p-4 text-[#070B14] flex items-center gap-3">
                      <Sparkles className="h-5 w-5 shrink-0" />
                      <p className="text-sm font-bold leading-snug">
                        {selectedMeta.povFeelMessage}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onMouseDown={startPovHold}
                      onMouseUp={cancelPovHold}
                      onMouseLeave={cancelPovHold}
                      onTouchStart={(e) => {
                        e.preventDefault();
                        startPovHold();
                      }}
                      onTouchEnd={cancelPovHold}
                      className="relative w-full overflow-hidden rounded-xl border border-[#C8FF00]/50 bg-white/10 py-3.5 px-4 text-sm font-bold text-white cursor-pointer select-none"
                    >
                      <div
                        style={{ width: `${povProgress}%` }}
                        className="pointer-events-none absolute inset-y-0 left-0 bg-[#C8FF00] transition-[width] duration-75"
                      />
                      <span
                        className={`relative z-10 inline-flex items-center justify-center gap-2 ${
                          povProgress > 45 ? "text-[#070B14]" : "text-white"
                        }`}
                      >
                        <Hand className="h-4 w-4" />
                        <span>
                          {povProgress > 0
                            ? `Holding... ${povProgress}%`
                            : selectedMeta.povActionLabel}
                        </span>
                      </span>
                    </button>
                  )}
                </div>

                {/* Two-column Breakdown: Typical Cold Feet + Official Checks */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E5E1D8] bg-white p-5 space-y-3">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                      What Usually Causes Cold Feet
                    </p>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#0F172A]">
                      {selectedMeta.typicalColdFeet.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Flame className="h-4 w-4 text-[#FF4D2A] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#E5E1D8] bg-white p-5 space-y-3">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F172A]">
                      Check Officially Before Locking
                    </p>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#0F172A]">
                      {selectedMeta.officialChecks.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#0B1221] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Safe-Mode Backup Card */}
                {backupExp && (
                  <div className="rounded-2xl border border-[#E5E1D8] bg-[#EFECE6]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-20 rounded-xl overflow-hidden shrink-0">
                        <Image
                          src={backupExp.imageUrl}
                          alt={backupExp.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D]">
                          Friend Nervous? Safe-Mode Backup
                        </p>
                        <p className="font-display text-sm font-bold text-[#0F172A]">
                          {backupExp.name}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setSelectedExp(backupExp);
                      }}
                      className="rounded-xl border border-[#0B1221]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:border-[#0B1221] transition-colors cursor-pointer shrink-0"
                    >
                      Inspect Backup →
                    </button>
                  </div>
                )}

                {/* Primary Squad Action */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.win();
                      setSelectedExp(null);
                      router.push("/squad");
                    }}
                    className="btn-tactile-coral flex-1 inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#FF4D2A] px-6 text-sm font-bold text-white cursor-pointer"
                  >
                    <Users className="h-4 w-4" />
                    <span>Debate this in a Private Squad Room</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Eligibility-Gated Bucketlistt Official Info Handoff */}
                <BucketlisttHandoffCard
                  sessionId={null}
                  experienceId={selectedExp.id}
                  experienceName={selectedExp.name}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
