"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { BUDGET_TIERS } from "@/data/squadGames";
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
    await onPickBudget(tierId);
  };

  const handleReveal = async () => {
    const next = !room.budgetRevealed;
    if (next) {
      sfx.win();
      onCelebrate();
    } else {
      sfx.pop();
    }
    await onToggleReveal(next);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-[#E5E1D8] bg-white p-6 sm:p-8 shadow-[0_16px_45px_-28px_rgba(11,18,33,0.14)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1221] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
              Step 02 · Secret Budget Poker
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2.5">
              Drop your comfortable adventure spend privately.
            </h2>
            <p className="text-sm text-[#525B6D] mt-1">
              Nobody ever sees your individual card — we only reveal the{" "}
              <strong className="text-[#0F172A]">safe group sweet spot</strong> plus the estimated
              10% Bucketlistt lock-today range.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#F8F7F4] border border-[#E5E1D8] px-4 py-2.5 self-start shrink-0">
            <Lock className="h-4 w-4 text-[#0F172A]" />
            <span className="text-xs font-bold text-[#0F172A]">
              {votedCount}/{room.members.length} cards down
            </span>
          </div>
        </div>

        {/* 4 Secret Budget Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BUDGET_TIERS.map((tier) => {
            const isSelected = myChoice === tier.id;
            return (
              <motion.button
                key={tier.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => void handleSelect(tier.id)}
                className={`relative text-left rounded-3xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "border-[#0B1221] bg-[#0B1221] text-white shadow-lg"
                    : "border-[#E5E1D8] bg-[#F8F7F4]/80 hover:border-[#0B1221]/40 hover:bg-white text-[#0F172A]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{tier.emoji}</span>
                    {isSelected && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C8FF00] text-[#070B14]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                      isSelected ? "text-[#C8FF00]" : "text-[#525B6D]"
                    }`}
                  >
                    {tier.label}
                  </p>
                  <p className="font-display text-2xl font-extrabold mt-1">{tier.range}</p>
                  <p
                    className={`text-xs mt-2 leading-relaxed ${
                      isSelected ? "text-white/75" : "text-[#525B6D]"
                    }`}
                  >
                    {tier.tagline}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t font-mono text-[11px] font-semibold ${
                    isSelected
                      ? "border-white/15 text-[#C8FF00]"
                      : "border-[#E5E1D8] text-[#0F172A]"
                  }`}
                >
                  {tier.lockTodayHint}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Face-down Table & Reveal */}
        <div className="mt-7 rounded-[24px] bg-[#070B14] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00]">
                Privacy-Protected Table
              </p>
              <h3 className="font-display text-lg font-extrabold mt-0.5">
                Squad Cards on the Table
              </h3>
            </div>

            <button
              type="button"
              disabled={votedCount === 0}
              onClick={() => void handleReveal()}
              className="btn-tactile-lime inline-flex h-11 items-center gap-2 rounded-xl bg-[#C8FF00] px-4 text-xs font-extrabold text-[#070B14] disabled:opacity-40 cursor-pointer"
            >
              {room.budgetRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>
                {room.budgetRevealed ? "Hide Sweet Spot" : "Reveal Group Sweet Spot"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            {room.members.map((member) => {
              const hasVoted = Boolean(room.budgets[member.id]);
              return (
                <div
                  key={member.id}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    hasVoted
                      ? "border-[#C8FF00]/45 bg-[#C8FF00]/12 text-[#C8FF00]"
                      : "border-white/15 bg-white/5 text-white/55"
                  }`}
                >
                  <span>{member.avatar}</span>
                  <span>{member.name}</span>
                  <span className="font-mono text-[10px]">{hasVoted ? "LOCKED" : "PICKING"}</span>
                </div>
              );
            })}
          </div>

          {room.budgetRevealed && summary.budgetResult.isReady ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#C8FF00] p-5 text-[#070B14] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Safe Group Adventure Zone</span>
                </div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold">
                  {summary.budgetResult.sweetSpotRange} · {summary.budgetResult.sweetSpotLabel}
                </p>
                <p className="font-mono text-xs font-bold">
                  {summary.budgetResult.lockTodayHint}
                </p>
                <p className="text-xs font-medium text-[#070B14]/80 max-w-lg">
                  {summary.budgetResult.vibeNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onNextGame("roast");
                }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#070B14] px-5 text-xs font-extrabold text-[#C8FF00] hover:bg-[#121C32] cursor-pointer shrink-0"
              >
                <span>Next: Fear &amp; Safety Shield</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 flex items-center gap-2.5 text-xs text-white/75">
              <ShieldCheck className="h-4 w-4 text-[#C8FF00] shrink-0" />
              <span>
                Everyone drops a card first, then click <strong>Reveal Group Sweet Spot</strong> to
                see the safe adventure spend zone for the whole group.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
