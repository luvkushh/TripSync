"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Calendar,
  Camera,
  Check,
  Copy,
  Dices,
  Download,
  ExternalLink,
  Flame,
  Hand,
  MessageCircle,
  Plane,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { WEEKEND_OPTIONS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { downloadBoardingPassPng } from "@/lib/squad/boardingPassCanvas";
import { sfx } from "@/lib/sound/sfx";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";
import type { ComputedSquadSummary, SquadGameId, SquadMember, SquadRoom } from "@/types/squad";

interface DatesAndBoardingPassProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onToggleWeekend: (weekendId: string) => Promise<void>;
  onCommitPinkyPromise: () => Promise<void>;
  onSelectGame: (game: SquadGameId) => void;
  onCelebrate: () => void;
}

export function DatesAndBoardingPass({
  room,
  currentMember,
  summary,
  onToggleWeekend,
  onCommitPinkyPromise,
  onSelectGame,
  onCelebrate,
}: DatesAndBoardingPassProps) {
  const myWeekends = new Set(room.weekends[currentMember.id] ?? []);
  const isCommitted = Boolean(currentMember.committedAt);

  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);
  const [intentChoice, setIntentChoice] = useState<"yes_book_now" | "still_thinking" | null>(null);
  const [thinkingReason, setThinkingReason] = useState<"Budget" | "Fear" | "Dates" | null>(null);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, []);

  const startHold = () => {
    if (isCommitted) return;
    setIsHolding(true);
    const startTime = Date.now();
    const duration = 2000;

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
    if (!isCommitted) setHoldProgress(0);
  };

  const buildShareText = () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/squad/${room.code}?ref=friend`
        : "";
    const titlesLine =
      summary.roastTitles.length > 0
        ? "\n😂 Squad Roast Titles:\n" +
          summary.roastTitles
            .slice(0, 3)
            .map((r) => `• ${r.roastEmoji} ${r.roastTitle}: ${r.memberName}`)
            .join("\n")
        : "";

    return `🎫 TRIPSYNC × BUCKETLISTT BOARDING PASS
Squad: ${room.name} (Code: ${room.code})
🔥 Winning Adventure: ${summary.winningAdventure.emoji} ${summary.winningAdventure.name}
⚡ 10% Lock Price: ${summary.budgetResult.lockTodayHint} (Pay rest at venue!)
📅 Best Weekend: ${summary.bestWeekend ? `${summary.bestWeekend.label} (${summary.bestWeekend.freeCount}/${summary.bestWeekend.totalMembers} free)` : "Tap to vote!"}
🤙 Pinky Promises: ${summary.committedCount}/${room.members.length}${titlesLine}

Join & lock your 10% slot: ${shareUrl}`;
  };

  const handleBucketlisttClick = async () => {
    sfx.win();
    const handoff = buildBucketlisttHandoffTarget(
      summary.winningAdventure.experienceId,
      "boarding_pass_10pct_cta"
    );

    await trackEvent("bucketlistt_click", {
      properties: {
        room_code: room.code,
        experience_id: summary.winningAdventure.experienceId,
        experience_name: summary.winningAdventure.name,
        team_tag: handoff.campaignTag,
        destination: handoff.destinationUrl,
      },
    });

    if (handoff.destinationUrl) {
      window.open(handoff.destinationUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSharePassWhatsApp = async () => {
    sfx.pop();
    const text = buildShareText();
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/squad/${room.code}?ref=friend`
        : "";

    void trackEvent("boarding_pass_shared", {
      properties: {
        room_code: room.code,
        experience_id: summary.winningAdventure.experienceId,
        channel: "whatsapp_or_webshare",
      },
    });

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `TripSync Boarding Pass — ${room.name}`,
          text,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to WhatsApp link
      }
    }

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleDownloadPoster = () => {
    sfx.win();
    void trackEvent("boarding_pass_shared", {
      properties: {
        room_code: room.code,
        experience_id: summary.winningAdventure.experienceId,
        channel: "download_png_poster",
      },
    });
    void downloadBoardingPassPng(room, summary);
  };

  const handleCopyPassLink = async () => {
    sfx.pop();
    void trackEvent("boarding_pass_shared", {
      properties: {
        room_code: room.code,
        experience_id: summary.winningAdventure.experienceId,
        channel: "copy_pass",
      },
    });
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleIntentPulse = (intent: "yes_book_now" | "still_thinking") => {
    sfx.pop();
    setIntentChoice(intent);
    if (intent === "yes_book_now") onCelebrate();
    void trackEvent("booking_intent_pulse", {
      properties: {
        intent,
        room_code: room.code,
        experience_id: summary.winningAdventure.experienceId,
      },
    });
  };

  const handleThinkingReason = (reason: "Budget" | "Fear" | "Dates") => {
    sfx.pop();
    setThinkingReason(reason);
    void trackEvent("hesitation_logged", {
      properties: {
        reason,
        source: "boarding_pass_pulse",
        room_code: room.code,
      },
    });
  };

  const maxWeekendCount = Math.max(1, ...Object.values(summary.weekendCounts));

  return (
    <div className="space-y-6">
      {/* PARTIFUL-STYLE SHAREABLE ADVENTURE BOARDING PASS */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-3xl relative overflow-hidden rounded-[32px] border-2 border-[#0B1020] bg-[#0B1020] text-white shadow-[0_14px_0_rgba(11,16,32,0.14),0_28px_60px_-20px_rgba(11,16,32,0.45)]"
      >
        <div className="relative h-52 sm:h-60 w-full overflow-hidden">
          <Image
            src={summary.winningAdventure.imageUrl}
            alt={summary.winningAdventure.name}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/55 to-[#0B1020]/25" />

          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0B1020]/90 backdrop-blur-md border border-white/15 px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#C8FF00]">
              <Image
                src="/images/logo-dark.png"
                alt="TripSync"
                width={730}
                height={168}
                className="h-4 w-auto object-contain"
              />
              <span>× BUCKETLISTT PASS</span>
            </span>
            <span className="rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B1020]">
              CODE · {room.code}
            </span>
          </div>

          <div className="absolute bottom-4 left-5 right-5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C8FF00]">
              SQUAD: {room.name}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight mt-0.5">
              {summary.winningAdventure.emoji} {summary.winningAdventure.name}
            </h2>
          </div>
        </div>

        {/* Perforated ticket divider */}
        <div className="relative flex items-center">
          <div className="h-6 w-3 rounded-r-full bg-[#FAF9F6]" />
          <div className="flex-1 border-t-2 border-dashed border-white/20" />
          <div className="h-6 w-3 rounded-l-full bg-[#FAF9F6]" />
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* 3 Spec Cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#C8FF00] p-4 text-[#0B1020]">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 fill-[#0B1020]" />
                10% LOCK PRICE
              </p>
              <p className="font-display text-lg font-extrabold mt-1 leading-snug">
                {summary.budgetResult.lockTodayHint}
              </p>
              <p className="text-[11px] font-bold opacity-80 mt-0.5">
                Pay rest when you reach!
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/15 p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-[#C8FF00]" />
                BUDGET SWEET SPOT
              </p>
              <p className="font-display text-lg font-extrabold text-white mt-1">
                {summary.budgetResult.sweetSpotRange}
              </p>
              <p className="text-[11px] text-white/70 mt-0.5">
                {summary.budgetResult.sweetSpotLabel}
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/15 p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#C8FF00]" />
                BEST WEEKEND
              </p>
              <p className="font-display text-lg font-extrabold text-white mt-1">
                {summary.bestWeekend ? summary.bestWeekend.label : "Vote Below"}
              </p>
              <p className="text-[11px] text-white/70 mt-0.5">
                {summary.bestWeekend
                  ? `${summary.bestWeekend.freeCount}/${summary.bestWeekend.totalMembers} friends free`
                  : "Tap your free slots"}
              </p>
            </div>
          </div>

          {/* Squad Roast Titles */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
            <p className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#C8FF00] mb-2.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              OFFICIAL SQUAD ROAST TITLES
            </p>
            {summary.roastTitles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {summary.roastTitles.map((r) => (
                  <span
                    key={r.roastTitle}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <span>{r.roastEmoji}</span>
                    <span className="text-white/80">{r.roastTitle}:</span>
                    <span className="font-extrabold text-[#C8FF00]">
                      {r.avatar} {r.memberName}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/65">
                Play Step 3 (Roast) to stamp &ldquo;Certified Ride-or-Die&rdquo; &amp; &ldquo;Camera
                Crew Only&rdquo; onto this pass!
              </p>
            )}
          </div>

          {/* HIGH-CONVERSION CTAS + PNG DOWNLOAD */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => void handleBucketlisttClick()}
              className="btn-tactile-coral w-full inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-4 sm:px-6 py-3 text-sm sm:text-base font-extrabold text-white text-center cursor-pointer"
            >
              <Flame className="h-5 w-5 text-[#C8FF00]" />
              <span>Check Live 10% Slots on Bucketlistt →</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </button>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => void handleSharePassWhatsApp()}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#25D366] px-3.5 text-xs font-extrabold text-[#0B1020] hover:brightness-95 transition-all cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Dare on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPoster}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#C8FF00] px-3.5 text-xs font-extrabold text-[#0B1020] hover:bg-[#B5E800] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>Download Story PNG</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyPassLink()}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                {copiedSummary ? (
                  <Check className="h-4 w-4 text-[#C8FF00]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedSummary ? "Copied!" : "Copy Invite"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onSelectGame("wheel");
                }}
                className="inline-flex items-center gap-1.5 font-bold text-white/75 hover:text-[#C8FF00] cursor-pointer"
              >
                <Dices className="h-3.5 w-3.5" />
                <span>Tied? Spin Tie-Breaker Wheel 🎡</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onSelectGame("vault");
                }}
                className="inline-flex items-center gap-1.5 font-bold text-white/75 hover:text-[#C8FF00] cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Open Squad Trip Dump Vault 📸</span>
              </button>
            </div>
          </div>

          {/* 1-TAP BOOKING INTENT MICRO-PULSE */}
          <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                  1-TAP PULSE CHECK
                </p>
                <p className="text-sm font-extrabold text-white">
                  After playing with your squad, would you lock a 10% slot now?
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleIntentPulse("yes_book_now")}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    intentChoice === "yes_book_now"
                      ? "bg-[#C8FF00] text-[#0B1020] ring-2 ring-white"
                      : "bg-white/10 text-white hover:bg-[#C8FF00] hover:text-[#0B1020]"
                  }`}
                >
                  Yes, I&apos;m in! 🔥
                </button>
                <button
                  type="button"
                  onClick={() => handleIntentPulse("still_thinking")}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    intentChoice === "still_thinking"
                      ? "bg-white text-[#0B1020]"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  Still thinking 🤔
                </button>
              </div>
            </div>

            {intentChoice === "yes_book_now" && (
              <p className="mt-2.5 text-xs font-bold text-[#C8FF00]">
                🎉 Let&apos;s go! Hit the coral button above to check live 10% slots on Bucketlistt!
              </p>
            )}

            {intentChoice === "still_thinking" && (
              <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-white/75">
                  What&apos;s still holding you back?
                </span>
                {(["Budget", "Fear", "Dates"] as const).map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => handleThinkingReason(reason)}
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition-colors cursor-pointer ${
                      thinkingReason === reason
                        ? "bg-[#F24822] text-white"
                        : "bg-white/10 text-white/90 hover:bg-white/20"
                    }`}
                  >
                    {reason === "Budget" ? "💸 Budget" : reason === "Fear" ? "🫣 Fear" : "📅 Dates"}
                  </button>
                ))}
                {thinkingReason && (
                  <span className="text-[11px] font-bold text-[#C8FF00]">✓ Logged anonymously!</span>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Bottom Row: Weekend Heatmap + Hold-to-Commit Pinky Promise */}
      <div className="mx-auto max-w-3xl grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 min-w-0 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h3 className="font-display text-lg font-extrabold text-[#0B1020]">
              📅 Tap free weekends
            </h3>
            {summary.bestWeekend && (
              <span className="rounded-lg bg-[#0B1020] px-2.5 py-1 text-[11px] font-extrabold text-[#C8FF00]">
                🔥 {summary.bestWeekend.label}
              </span>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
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
                  className={`text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
                    selected
                      ? "border-[#0B1020] bg-[#C8FF00]/30 shadow-[0_3px_0_#0B1020]"
                      : isHot
                        ? "border-emerald-400 bg-emerald-50/70"
                        : "border-[#E6E1D6] bg-[#FAF9F6] hover:border-[#0B1020]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-xs font-extrabold text-[#0B1020]">
                      {wk.label}
                    </span>
                    <span className="rounded-full bg-white border border-[#E6E1D6] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B1020]">
                      {count}/{room.members.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#525B6D] mt-0.5">{wk.sublabel}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 rounded-[28px] border-2 border-[#0B1020] bg-white p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#F24822]">
              🤙 NO-FLAKING PACT
            </span>
            <h3 className="font-display text-lg font-extrabold text-[#0B1020] mt-1">
              Pinky Promise Lock
            </h3>
            <p className="text-xs text-[#525B6D] mt-1">
              Hold 2s to seal your spot — zero &ldquo;kal dekhte hain&rdquo; allowed.
            </p>
          </div>

          <div className="my-4">
            {isCommitted ? (
              <div className="rounded-2xl bg-[#C8FF00] border-2 border-[#0B1020] p-3.5 text-center text-[#0B1020]">
                <p className="font-display text-sm font-extrabold">🤙 Officially Locked In!</p>
                <p className="text-[11px] font-bold opacity-80">
                  {summary.committedCount}/{room.members.length} squad locked
                </p>
              </div>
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
                className="relative w-full overflow-hidden rounded-2xl border-2 border-[#0B1020] bg-[#0B1020] py-4 px-3 text-center select-none cursor-pointer"
              >
                <div
                  style={{ width: `${holdProgress}%` }}
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#C8FF00] transition-[width] duration-75"
                />
                <span
                  className={`relative z-10 inline-flex items-center justify-center gap-1.5 font-display text-sm font-extrabold ${
                    holdProgress > 45 ? "text-[#0B1020]" : "text-white"
                  }`}
                >
                  <Hand className="h-4 w-4" />
                  <span>{isHolding ? `Holding... ${holdProgress}%` : "Hold 2s to Lock 🤙"}</span>
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {room.members.map((m) => (
              <span
                key={m.id}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                  m.committedAt
                    ? "bg-[#C8FF00] text-[#0B1020]"
                    : "bg-[#FAF9F6] border border-[#E6E1D6] text-[#525B6D]"
                }`}
              >
                <span>{m.avatar}</span>
                <span>{m.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
