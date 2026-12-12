"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff, Lock, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { BUDGET_TIERS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import type {
  BudgetTierId,
  ComputedSquadSummary,
  SquadGameId,
  SquadMember,
  SquadRoom,
} from "@/types/squad";

interface BudgetPokerGameProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onPickBudget: (tierId: BudgetTierId) => Promise<void>;
  onToggleReveal: (revealed: boolean) => Promise<void>;
  onNextGame: (game: SquadGameId) => void;
  onCelebrate: () => void;
}

export function BudgetPokerGame({
  room,
  currentMember,
  summary,
  onPickBudget,
  onToggleReveal,
  onNextGame,
  onCelebrate,
}: BudgetPokerGameProps) {
  const myChoice = room.budgets[currentMember.id] ?? null;
  const votedCount = summary.budgetResult.votedCount;

  const handleSelect = async (tierId: BudgetTierId) => {
    sfx.flip();
    if (tierId === "chill") {
      void trackEvent("hesitation_logged", {
        properties: { reason: "Budget", source: "budget_poker_chill_tier", room_code: room.code },
      });
    }
    await onPickBudget(tierId);
  };

  const handleReveal = async () => {
    const next = !room.budgetRevealed;
    if (next) {
      sfx.win();
      onCelebrate();
      void trackEvent("budget_revealed", {
        properties: {
          room_code: room.code,
          sweet_spot: summary.budgetResult.sweetSpotRange,
        },
      });
      void trackEvent("game_completed", {
        properties: { game: "budget_poker", room_code: room.code },
      });
    } else {
      sfx.pop();
    }
    await onToggleReveal(next);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border-2 border-[#0B1020] bg-white p-5 sm:p-7 shadow-[0_10px_0_rgba(11,16,32,0.1)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#FACC15] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#0B1020]">
              🃏 GAME 02 · SECRET BUDGET POKER
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1020] mt-2">
              Drop your comfy budget secretly.
            </h2>
            <p className="text-sm text-[#525B6D] mt-1">
              Nobody ever sees your individual card — we only reveal the{" "}
              <strong className="text-[#0B1020]">safe group sweet spot</strong>!
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FAF9F6] border border-[#E6E1D6] px-4 py-2.5 self-start">
            <Lock className="h-4 w-4 text-[#0B1020]" />
            <span className="text-xs font-extrabold text-[#0B1020]">
              {votedCount}/{room.members.length} cards down
            </span>
          </div>
        </div>

        {/* 4 Secret Poker Cards */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {BUDGET_TIERS.map((tier) => {
            const isSelected = myChoice === tier.id;
            return (
              <motion.button
                key={tier.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => void handleSelect(tier.id)}
                className={`relative text-left rounded-3xl border-2 p-5 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#0B1020] bg-[#C8FF00] shadow-[0_6px_0_#0B1020]"
                    : "border-[#E6E1D6] bg-[#FAF9F6] hover:border-[#0B1020]/50 hover:bg-white"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-3.5 right-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
                <div className="text-3xl mb-2.5">{tier.emoji}</div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0B1020]/70">
                  {tier.label}
                </p>
                <p className="font-display text-2xl font-extrabold text-[#0B1020] mt-1">
                  {tier.range}
                </p>
                <p className="text-[11px] font-extrabold text-[#F24822] mt-1">
                  {tier.lockTodayHint}
                </p>
                <p className="text-xs text-[#121726]/75 mt-2 leading-relaxed">{tier.tagline}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Face-down Table & Reveal */}
        <div className="mt-7 rounded-[26px] bg-[#0B1020] p-5 sm:p-6 text-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00]">
                Poker Table · Privacy Protected
              </p>
              <h3 className="font-display text-lg font-extrabold mt-0.5">
                Squad Cards on the Table
              </h3>
            </div>

            <button
              type="button"
              disabled={votedCount === 0}
              onClick={() => void handleReveal()}
              className="btn-tactile-lime inline-flex h-11 items-center gap-2 rounded-xl bg-[#C8FF00] px-4 text-xs font-extrabold text-[#0B1020] disabled:opacity-40 cursor-pointer"
            >
              {room.budgetRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>
                {room.budgetRevealed ? "Hide Sweet Spot" : "Reveal Group Sweet Spot!"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {room.members.map((member) => {
              const hasVoted = Boolean(room.budgets[member.id]);
              return (
                <div
                  key={member.id}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-bold ${
                    hasVoted
                      ? "border-[#C8FF00]/50 bg-[#C8FF00]/15 text-[#C8FF00]"
                      : "border-white/15 bg-white/5 text-white/55"
                  }`}
                >
                  <span>{member.avatar}</span>
                  <span>{member.name}</span>
                  <span>{hasVoted ? "🃏 Locked" : "⏳ Picking..."}</span>
                </div>
              );
            })}
          </div>

          {/* Revealed Safe Zone + BOLD BUCKETLISTT 10% LOCK HIGHLIGHT CARD */}
          {room.budgetRevealed && summary.budgetResult.isReady ? (
            <div className="space-y-3.5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-[#C8FF00] p-5 text-[#0B1020] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Squad Safe Budget Sweet Spot</span>
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold">
                    {summary.budgetResult.sweetSpotRange} · {summary.budgetResult.sweetSpotLabel}
                  </p>
                  <p className="text-xs font-semibold text-[#0B1020]/80 max-w-lg">
                    {summary.budgetResult.vibeNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onNextGame("roast");
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0B1020] px-5 text-xs font-extrabold text-[#C8FF00] hover:bg-[#16203A] cursor-pointer shrink-0"
                >
                  <span>Next: Squad Roast Titles 😂</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>

              {/* High-Conversion Bucketlistt 10% Lock Highlight Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.12 }}
                className="rounded-2xl border-2 border-[#F24822] bg-[#F24822] p-4 sm:p-5 text-white flex items-start gap-3.5 shadow-[0_6px_24px_-8px_rgba(242,72,34,0.6)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1020] text-[#C8FF00]">
                  <Zap className="h-5 w-5 fill-[#C8FF00]" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#C8FF00]">
                    BUCKETLISTT 10% LOCK ADVANTAGE
                  </p>
                  <p className="font-display text-base sm:text-lg font-extrabold leading-snug mt-0.5">
                    Good news: On Bucketlistt, you only pay 10% today to lock your slot — pay the
                    rest when you reach!
                  </p>
                  <p className="text-xs font-semibold text-white/90 mt-1">
                    Estimated lock today: <span className="underline">{summary.budgetResult.lockTodayHint}</span> — no one has to front the entire group&apos;s money.
                  </p>
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 flex items-center gap-2.5 text-xs text-white/75">
              <ShieldCheck className="h-4 w-4 text-[#C8FF00] shrink-0" />
              <span>
                Pick a card above, then hit <strong>Reveal Group Sweet Spot</strong> to unlock the
                safe budget zone + Bucketlistt 10% lock perk.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
