"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  Copy,
  Flame,
  Hand,
  MessageCircle,
  Share2,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { BucketlisttHandoffCard } from "@/components/receipt/BucketlisttHandoffCard";
import { WEEKEND_OPTIONS } from "@/data/squadGames";
import { sfx } from "@/lib/sound/sfx";
import type { ComputedSquadSummary, SquadMember, SquadRoom } from "@/types/squad";

interface DatesAndBoardingPassProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onToggleWeekend: (weekendId: string) => Promise<void>;
  onCommitPinkyPromise: () => Promise<void>;
  onCelebrate: () => void;
}

export function DatesAndBoardingPass({
  room,
  currentMember,
  summary,
  onToggleWeekend,
  onCommitPinkyPromise,
  onCelebrate,
}: DatesAndBoardingPassProps) {
  const myWeekends = new Set(room.weekends[currentMember.id] ?? []);
  const isCommitted = Boolean(currentMember.committedAt);

  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, []);

  const startHold = () => {
    if (isCommitted) return;
    setIsHolding(true);
    const startTime = Date.now();
    const duration = 2200;

    holdTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdTimerRef.current) clearInterval(holdTimerRef.current);
        setIsHolding(false);
        sfx.win();
        onCelebrate();
        void onCommitPinkyPromise();
      }
    }, 40);
  };

  const cancelHold = () => {
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    setIsHolding(false);
    if (!isCommitted) {
      setHoldProgress(0);
    }
  };

  const buildShareText = () => {
    const shareUrl =
      typeof window !== "undefined" ? `${window.location.origin}/squad/${room.code}` : "";
    const checksLine =
      summary.comfortRadar.signals.length > 0
        ? "\nAnonymous Checks Before Booking:\n" +
          summary.comfortRadar.signals
            .slice(0, 3)
            .map((s) => `• ${s.label} (${s.count})`)
            .join("\n")
        : "";

    return `TRIPSYNC SQUAD ADVENTURE PASS
Squad: ${room.name} (Room: ${room.code})
Winning Adventure: ${summary.winningAdventure.name}
Safe Adventure Budget: ${summary.budgetResult.sweetSpotRange} (${summary.budgetResult.lockTodayHint})
Best Weekend: ${summary.bestWeekend ? `${summary.bestWeekend.label} (${summary.bestWeekend.freeCount}/${summary.bestWeekend.totalMembers} free)` : "Tap to pick!"}
Squad Locked In: ${summary.committedCount}/${room.members.length}${checksLine}

Open live squad room: ${shareUrl}`;
  };

  const handleCopySummary = async () => {
    sfx.pop();
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleWhatsAppShare = () => {
    sfx.pop();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(buildShareText())}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleNativeShare = async () => {
    sfx.pop();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `TripSync Adventure Pass — ${room.name}`,
          text: buildShareText(),
        });
        return;
      } catch {
        // cancelled
      }
    }
    await handleCopySummary();
  };

  const maxWeekendCount = Math.max(1, ...Object.values(summary.weekendCounts));

  return (
    <div className="space-y-6">
      {/* Top Row: Weekend Overlap Heatmap + Squad Lock-In Pact */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[28px] border border-[#E5E1D8] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525B6D]">
                Weekend Overlap Heatmap
              </span>
              <h3 className="font-display text-xl font-extrabold text-[#0F172A] mt-1">
                Tap every weekend you&apos;re free
              </h3>
            </div>
            {summary.bestWeekend && (
              <span className="rounded-xl bg-[#0B1221] px-3 py-1.5 text-xs font-bold text-[#C8FF00]">
                Top: {summary.bestWeekend.label}
              </span>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {WEEKEND_OPTIONS.map((wk) => {
              const selected = myWeekends.has(wk.id);
              const count = summary.weekendCounts[wk.id] ?? 0;
              const isHot = count > 0 && count === maxWeekendCount;

              return (
                <button
                  key={wk.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    void onToggleWeekend(wk.id);
                  }}
                  className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                    selected
                      ? "border-[#0B1221] bg-[#C8FF00]/25 ring-2 ring-[#0B1221]/10"
                      : isHot
                        ? "border-emerald-400 bg-emerald-50/70 hover:border-[#0B1221]"
                        : "border-[#E5E1D8] bg-[#F8F7F4] hover:border-[#0B1221]/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#0F172A]">
                      {wk.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        isHot
                          ? "bg-[#0B1221] text-[#C8FF00]"
                          : "bg-white border border-[#E5E1D8] text-[#525B6D]"
                      }`}
                    >
                      {count}/{room.members.length} free
                    </span>
                  </div>
                  <p className="text-[11px] text-[#525B6D] mt-1">{wk.sublabel}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hold-to-Commit Squad Pact */}
        <div className="lg:col-span-5 rounded-[28px] bg-[#070B14] p-6 text-white flex flex-col justify-between shadow-xl">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
              No-Flaking Pact
            </span>
            <h3 className="font-display text-2xl font-extrabold mt-1.5">
              Squad Pinky Promise
            </h3>
            <p className="text-xs text-white/70 mt-1.5 leading-relaxed">
              Press and hold for 2 seconds to show you&apos;re genuinely in once official Bucketlistt
              details check out.
            </p>
          </div>

          <div className="my-5">
            {isCommitted ? (
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-2xl bg-[#C8FF00] p-4 text-center text-[#070B14]"
              >
                <p className="font-display text-base font-extrabold">
                  You&apos;re Officially Locked In
                </p>
                <p className="text-xs font-semibold opacity-80 mt-0.5">
                  {summary.committedCount}/{room.members.length} squad members committed
                </p>
              </motion.div>
            ) : (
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
                className="relative w-full overflow-hidden rounded-2xl border border-[#C8FF00]/60 bg-white/10 py-5 px-4 text-center select-none cursor-pointer"
              >
                <div
                  style={{ width: `${holdProgress}%` }}
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#C8FF00] transition-[width] duration-75"
                />
                <span
                  className={`relative z-10 inline-flex items-center justify-center gap-2 font-display text-sm sm:text-base font-extrabold ${
                    holdProgress > 45 ? "text-[#070B14]" : "text-white"
                  }`}
                >
                  <Hand className="h-5 w-5" />
                  <span>
                    {isHolding ? `Keep holding... ${holdProgress}%` : "Hold 2s to Lock In"}
                  </span>
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {room.members.map((m) => (
              <span
                key={m.id}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  m.committedAt
                    ? "bg-[#C8FF00] text-[#070B14]"
                    : "bg-white/10 text-white/60"
                }`}
              >
                <span>{m.avatar}</span>
                <span>{m.name}</span>
                {m.committedAt && <Check className="h-3 w-3" />}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Shareable Squad Adventure Pass */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[32px] border border-[#E5E1D8] bg-white shadow-[0_24px_60px_-24px_rgba(11,18,33,0.18)]"
      >
        <div className="bg-[#070B14] px-6 py-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5">
            <BrandMark inverted />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8FF00]">
                OFFICIAL SQUAD ADVENTURE PASS
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-tight mt-0.5">
                {room.name}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <p className="font-mono text-[9px] uppercase tracking-widest text-white/50">
              SQUAD ROOM
            </p>
            <p className="font-mono text-xl font-extrabold tracking-widest text-[#C8FF00]">
              {room.code}
            </p>
          </div>
        </div>

        <div className="border-b border-dashed border-[#D8D3C8]" />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#0B1221] p-5 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00] flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5" />
                WINNING ADVENTURE
              </p>
              <p className="font-display text-xl font-extrabold mt-2 leading-snug">
                {summary.winningAdventure.name}
              </p>
              <p className="text-xs text-white/70 mt-1.5">
                {summary.winningAdventure.source === "wheel"
                  ? "Decided by Tie-Breaker Wheel"
                  : summary.winningAdventure.matchPercent > 0
                    ? `${summary.winningAdventure.matchPercent}% Squad Match`
                    : "Swipe in Dare ya Bail to match"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E1D8] bg-[#F8F7F4] p-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D] flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-[#0F172A]" />
                SAFE ADVENTURE BUDGET
              </p>
              <p className="font-display text-xl font-extrabold text-[#0F172A] mt-2">
                {summary.budgetResult.sweetSpotRange}
              </p>
              <p className="text-xs font-semibold text-[#525B6D] mt-1">
                {summary.budgetResult.lockTodayHint}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E1D8] bg-[#F8F7F4] p-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D] flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#0F172A]" />
                BEST WEEKEND
              </p>
              <p className="font-display text-xl font-extrabold text-[#0F172A] mt-2">
                {summary.bestWeekend ? summary.bestWeekend.label : "Pick Above"}
              </p>
              <p className="text-xs font-semibold text-[#525B6D] mt-1">
                {summary.bestWeekend
                  ? `${summary.bestWeekend.freeCount}/${summary.bestWeekend.totalMembers} friends free`
                  : "Tap your free weekends"}
              </p>
            </div>
          </div>

          {summary.comfortRadar.signals.length > 0 && (
            <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E1D8] p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525B6D] mb-3 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0F172A]" />
                ANONYMOUS SQUAD CHECKS BEFORE BOOKING
              </p>
              <div className="flex flex-wrap gap-2">
                {summary.comfortRadar.signals.map((sig) => (
                  <span
                    key={sig.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E1D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                  >
                    <span>{sig.emoji}</span>
                    <span>{sig.label}</span>
                    <span className="rounded-full bg-[#C8FF00] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#070B14]">
                      {sig.count}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Share Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E1D8]">
            <p className="text-xs font-medium text-[#525B6D]">
              Drop this Adventure Pass straight into your WhatsApp group chat.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-xs font-extrabold text-[#070B14] hover:brightness-95 transition-all cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Share to WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E5E1D8] bg-white px-4 text-xs font-bold text-[#0F172A] hover:border-[#0B1221] transition-colors cursor-pointer"
              >
                {copiedSummary ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedSummary ? "Copied Pass!" : "Copy Pass Text"}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="btn-tactile-navy inline-flex h-11 items-center gap-2 rounded-xl bg-[#0B1221] px-4 text-xs font-bold text-[#C8FF00] cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Eligibility-Gated Bucketlistt Official Experience Info Handoff */}
      <BucketlisttHandoffCard
        sessionId={null}
        experienceId={summary.winningAdventure.experienceId}
        experienceName={summary.winningAdventure.name}
      />
    </div>
  );
}
