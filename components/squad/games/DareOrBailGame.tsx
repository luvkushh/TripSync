"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Flame,
  Hand,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Skull,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { getExperienceById, SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import type {
  ComputedSquadSummary,
  SquadGameId,
  SquadMember,
  SquadRoom,
  SwipeChoice,
} from "@/types/squad";

interface DareOrBailGameProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onSwipe: (experienceId: string, choice: SwipeChoice) => Promise<void>;
  onNextGame: (game: SquadGameId) => void;
  onCelebrate: () => void;
}

export function DareOrBailGame({
  room,
  currentMember,
  summary,
  onSwipe,
  onNextGame,
  onCelebrate,
}: DareOrBailGameProps) {
  const mySwipes = room.swipes[currentMember.id] ?? {};
  const unswiped = SAMPLE_EXPERIENCES.filter((e) => !mySwipes[e.id]);
  const [replayMode, setReplayMode] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [exitDir, setExitDir] = useState(1);

  // 3-second POV Courage micro-interaction ("Hold to Feel the Drop / Rapid")
  const [povProgress, setPovProgress] = useState(0);
  const [povHolding, setPovHolding] = useState(false);
  const [povCompletedForId, setPovCompletedForId] = useState<string | null>(null);
  const povTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Safe-Mode instant recommendation when user bails on a high-thrill card
  const [safeModeSuggestion, setSafeModeSuggestion] = useState<{
    bailedName: string;
    backupId: string;
    backupName: string;
    backupEmoji: string;
    added: boolean;
  } | null>(null);

  const currentExp = replayMode ? SAMPLE_EXPERIENCES[replayIndex] : unswiped[0];
  const currentMeta = currentExp ? ADVENTURE_PLAY_META[currentExp.id] : null;
  const completedCount = Object.keys(mySwipes).length;
  const allDone = !replayMode && unswiped.length === 0;

  useEffect(() => {
    return () => {
      if (povTimerRef.current) clearInterval(povTimerRef.current);
    };
  }, []);

  // Reset POV meter when card changes
  useEffect(() => {
    if (povTimerRef.current) clearInterval(povTimerRef.current);
    setPovHolding(false);
    setPovProgress(0);
  }, [currentExp?.id]);

  const startPovHold = () => {
    if (!currentExp) return;
    if (povCompletedForId === currentExp.id) return;
    setPovHolding(true);
    const startTime = Date.now();
    const duration = 3000; // crisp 3-second adrenaline build
    let lastTickStep = 0;

    povTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setPovProgress(pct);

      const tickStep = Math.floor(pct / 15);
      if (tickStep > lastTickStep) {
        lastTickStep = tickStep;
        sfx.tick();
      }

      if (pct >= 100) {
        if (povTimerRef.current) clearInterval(povTimerRef.current);
        setPovHolding(false);
        setPovCompletedForId(currentExp.id);
        sfx.dream();
        onCelebrate();
      }
    }, 45);
  };

  const cancelPovHold = () => {
    if (povTimerRef.current) clearInterval(povTimerRef.current);
    setPovHolding(false);
    if (povProgress < 100) setPovProgress(0);
  };

  const handleChoice = async (choice: SwipeChoice) => {
    if (!currentExp) return;
    const meta = ADVENTURE_PLAY_META[currentExp.id];

    if (choice === "bail") {
      setExitDir(-1);
      sfx.swipeLeft();

      // Zero dead ends: trigger Safe-Mode Bucketlistt backup immediately on high-thrill bail!
      if (meta?.isHighThrill) {
        const backup =
          getExperienceById(meta.safeModeBackupId) ?? getExperienceById("jim-corbett-safari");
        if (backup) {
          setSafeModeSuggestion({
            bailedName: currentExp.name,
            backupId: backup.id,
            backupName: backup.name,
            backupEmoji: ADVENTURE_PLAY_META[backup.id]?.emoji ?? "🐯",
            added: false,
          });
        }
        void trackEvent("hesitation_logged", {
          properties: {
            reason: "Fear",
            source: "dare_or_bail_high_thrill_bail",
            experience_id: currentExp.id,
            room_code: room.code,
          },
        });
      }
    } else if (choice === "dream") {
      setExitDir(1);
      sfx.dream();
      onCelebrate();
      setSafeModeSuggestion(null);
    } else if (choice === "send") {
      setExitDir(1);
      sfx.swipeRight();
      setSafeModeSuggestion(null);
    } else {
      setExitDir(0);
      sfx.pop();
    }

    await onSwipe(currentExp.id, choice);

    if (replayMode) {
      if (replayIndex + 1 >= SAMPLE_EXPERIENCES.length) {
        setReplayMode(false);
        setReplayIndex(0);
        sfx.win();
        onCelebrate();
      } else {
        setReplayIndex((i) => i + 1);
      }
    } else if (unswiped.length === 1) {
      void trackEvent("game_completed", {
        properties: { game: "dare_or_bail", room_code: room.code },
      });
      sfx.win();
      onCelebrate();
    }
  };

  const handleAddSafeModePick = async () => {
    if (!safeModeSuggestion) return;
    sfx.swipeRight();
    await onSwipe(safeModeSuggestion.backupId, "send");
    setSafeModeSuggestion((prev) => (prev ? { ...prev, added: true } : null));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: Playable Swipe Deck */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-[30px] border-2 border-[#0B1020] bg-[#0B1020] p-4 sm:p-5 text-white shadow-[0_10px_0_rgba(11,16,32,0.14)]">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                GAME 01 · DARE YA BAIL?
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold">
                Swipe Bucketlistt India Thrills
              </h2>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-[#C8FF00]">
              {Math.min(completedCount, SAMPLE_EXPERIENCES.length)}/{SAMPLE_EXPERIENCES.length}
            </span>
          </div>

          {allDone ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-[22px] bg-white/[0.06] border border-white/15 p-6 sm:p-8 text-center space-y-4"
            >
              <div className="text-5xl">🔥</div>
              <h3 className="font-display text-2xl font-extrabold">
                All Bucketlistt swipes locked!
              </h3>
              <p className="text-sm text-white/75 max-w-sm mx-auto">
                Your squad&apos;s #1 match right now is{" "}
                <span className="font-extrabold text-[#C8FF00]">
                  {summary.topAdventures[0]?.emoji} {summary.topAdventures[0]?.name} (
                  {summary.topAdventures[0]?.matchPercent}% match)
                </span>
                .
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onNextGame("budget");
                  }}
                  className="btn-tactile-coral inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-5 text-sm font-extrabold text-white cursor-pointer"
                >
                  <span>Next: Secret Budget Poker 🃏</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setReplayIndex(0);
                    setReplayMode(true);
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Edit My Swipes</span>
                </button>
              </div>
            </motion.div>
          ) : (
            currentExp && (
              <>
                {/* Swipeable Photo Card with clean dark gradient */}
                <div className="relative h-[340px] sm:h-[370px] w-full overflow-hidden rounded-[22px] bg-[#16203A]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentExp.id}
                      initial={{ opacity: 0, scale: 0.94, x: exitDir * 25 }}
                      animate={{
                        opacity: 1,
                        scale: povHolding ? 1.03 : 1,
                        x: povHolding ? [0, -3, 3, -2, 2, 0] : 0,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.88,
                        x: exitDir * 140,
                        rotate: exitDir * 10,
                      }}
                      transition={{
                        duration: povHolding ? 0.3 : 0.25,
                        repeat: povHolding ? Infinity : 0,
                      }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.5}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 75) void handleChoice("send");
                        else if (info.offset.x < -75) void handleChoice("bail");
                      }}
                      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
                    >
                      <Image
                        src={currentExp.imageUrl}
                        alt={currentExp.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 560px"
                        className="object-cover"
                      />
                      {/* Clean multi-stop dark gradient for effortless readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/60 to-[#0B1020]/15" />

                      {/* Non-overlapping top pills */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1020]/85 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/15">
                          <span>{currentMeta?.emoji ?? "🏔️"}</span>
                          <span>{currentMeta?.vibeTag ?? currentExp.category}</span>
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                            currentMeta?.isSafeMode
                              ? "bg-emerald-400 text-[#0B1020]"
                              : "bg-[#C8FF00] text-[#0B1020]"
                          }`}
                        >
                          {currentMeta?.isSafeMode
                            ? "🛡️ Safe-Mode Friendly"
                            : `Thrill ${"⚡".repeat(Math.min(currentMeta?.thrillLevel ?? 4, 5))}`}
                        </span>
                      </div>

                      {/* Bottom info cleanly contained */}
                      <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00] truncate">
                          {currentMeta?.locationVibe} · {currentMeta?.durationHint}
                        </p>
                        <h3 className="font-display text-2xl sm:text-[26px] font-extrabold text-white leading-tight line-clamp-2">
                          {currentExp.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/85 leading-snug line-clamp-2">
                          {currentMeta?.darePrompt}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* 3-Second "Hold to Feel the Drop / Rapid" POV Courage Micro-Interaction */}
                <div className="mt-3">
                  {povCompletedForId === currentExp.id ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-[#C8FF00] bg-[#C8FF00]/15 px-4 py-3 text-xs font-extrabold text-[#C8FF00] flex items-center gap-2"
                    >
                      <Zap className="h-4 w-4 shrink-0 fill-[#C8FF00]" />
                      <span>{currentMeta?.povFeelMessage}</span>
                    </motion.div>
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
                      className="relative w-full overflow-hidden rounded-2xl border border-white/20 bg-white/[0.08] py-3 px-4 text-center select-none cursor-pointer transition-colors hover:border-[#F24822]"
                    >
                      <div
                        style={{ width: `${povProgress}%` }}
                        className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#F24822] to-[#C8FF00] transition-[width] duration-75"
                      />
                      <span
                        className={`relative z-10 inline-flex items-center justify-center gap-2 text-xs font-extrabold ${
                          povProgress > 45 ? "text-[#0B1020]" : "text-white"
                        }`}
                      >
                        <Hand className="h-4 w-4" />
                        <span>
                          {povHolding
                            ? `Adrenaline rising... ${povProgress}% ⚡`
                            : `⚡ ${currentMeta?.povActionLabel ?? "Hold 3s to Feel the Rush"}`}
                        </span>
                      </span>
                    </button>
                  )}
                </div>

                {/* 4 Playful Action Buttons */}
                <div className="mt-3 grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleChoice("bail")}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-rose-400/35 bg-rose-500/15 py-3 text-rose-200 hover:bg-rose-500/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Skull className="h-5 w-5" />
                    <span className="text-[11px] font-extrabold">Bail</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleChoice("maybe")}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/15 bg-white/10 py-3 text-white/90 hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <HelpCircle className="h-5 w-5" />
                    <span className="text-[11px] font-extrabold">Maybe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleChoice("send")}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#C8FF00] py-3 text-[#0B1020] hover:bg-[#B5E800] active:scale-95 transition-all cursor-pointer shadow-[0_3px_0_#8DB700]"
                  >
                    <Flame className="h-5 w-5" />
                    <span className="text-[11px] font-extrabold">Full Send</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleChoice("dream")}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-amber-300/40 bg-amber-400/20 py-3 text-amber-200 hover:bg-amber-400/30 active:scale-95 transition-all cursor-pointer"
                  >
                    <Star className="h-5 w-5" />
                    <span className="text-[11px] font-extrabold">Dream!</span>
                  </button>
                </div>
              </>
            )
          )}
        </div>

        {/* Zero Dead Ends: Safe-Mode Bucketlistt Pivot Card */}
        <AnimatePresence>
          {safeModeSuggestion && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-3xl border-2 border-emerald-500 bg-emerald-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                    SAFE-MODE PIVOT · ZERO DEAD ENDS
                  </p>
                  <p className="text-sm font-extrabold text-[#0B1020] mt-0.5">
                    Too intense? Switch to {safeModeSuggestion.backupEmoji}{" "}
                    {safeModeSuggestion.backupName}!
                  </p>
                  <p className="text-xs text-emerald-900/80">
                    Beginner-friendly Bucketlistt classic — same squad memories, zero height panic.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={safeModeSuggestion.added}
                onClick={() => void handleAddSafeModePick()}
                className="shrink-0 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B1020] px-4 text-xs font-extrabold text-[#C8FF00] hover:bg-[#16203A] disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {safeModeSuggestion.added ? "✓ Added Safe Pick!" : "Vote Full Send 🔥"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Live Squad Match Leaderboard */}
      <div className="lg:col-span-5 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8FF00] text-[#0B1020]">
            <Trophy className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1020]">
              Live Bucketlistt Match Board
            </h3>
            <p className="text-[11px] text-[#525B6D]">Updates live as friends swipe</p>
          </div>
        </div>

        <div className="space-y-3">
          {summary.topAdventures.map((item, idx) => (
            <div
              key={item.experienceId}
              className={`rounded-2xl border p-3 transition-colors ${
                idx === 0 && item.totalVotes > 0
                  ? "border-[#0B1020] bg-[#C8FF00]/25"
                  : "border-[#E6E1D6] bg-[#FAF9F6]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg shrink-0">{item.emoji}</span>
                  <span className="text-sm font-extrabold text-[#0B1020] truncate">
                    {item.name}
                  </span>
                </div>
                <span className="font-mono text-xs font-extrabold text-[#0B1020] shrink-0">
                  {item.totalVotes > 0 ? `${item.matchPercent}%` : "—"}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#E6E1D6] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${item.matchPercent}%` }}
                  transition={{ duration: 0.4 }}
                  className={`h-full rounded-full ${
                    idx === 0 ? "bg-[#F24822]" : "bg-[#0B1020]/55"
                  }`}
                />
              </div>

              {item.totalVotes > 0 && (
                <div className="mt-1.5 flex items-center gap-3 text-[10px] font-bold text-[#525B6D]">
                  <span>⭐ {item.dreamCount} dream</span>
                  <span>🔥 {item.sendCount} send</span>
                  <span>💀 {item.bailCount} bail</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
