"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COMFORT_GUARDRAILS } from "@/data/squadGames";
import { sfx } from "@/lib/sound/sfx";
import type {
  ComputedSquadSummary,
  SquadGameId,
  SquadMember,
  SquadRoom,
} from "@/types/squad";

interface ColdFeetShieldGameProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onToggleComfort: (signalId: string) => Promise<void>;
  onNextGame: (game: SquadGameId) => void;
}

export function ColdFeetShieldGame({
  room,
  currentMember,
  summary,
  onToggleComfort,
  onNextGame,
}: ColdFeetShieldGameProps) {
  const mySignals = new Set(room.comfortSignals[currentMember.id] ?? []);
  const { comfortRadar, winningAdventure } = summary;

  const handleToggle = async (signalId: string) => {
    sfx.pop();
    await onToggleComfort(signalId);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: Private Comfort Guardrail Selector */}
      <div className="lg:col-span-7 rounded-[28px] border border-[#E5E1D8] bg-white p-6 sm:p-8 shadow-[0_16px_45px_-28px_rgba(11,18,33,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1221] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
            Step 03 · Cold Feet Shield
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F7F4] border border-[#E5E1D8] px-3 py-1 font-mono text-[11px] font-semibold text-[#0F172A]">
            <Lock className="h-3 w-3" />
            100% Anonymous
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
          Flag comfort guardrails privately — without anyone knowing it was you.
        </h2>
        <p className="text-sm text-[#525B6D] mt-2 leading-relaxed">
          Most group adventure plans quietly stall because someone is nervous about heights,
          swimming, or official eligibility rules and doesn&apos;t want to kill the vibe in chat.
          Tap anything true for you — your squad only sees anonymous totals.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {COMFORT_GUARDRAILS.map((item) => {
            const selected = mySignals.has(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => void handleToggle(item.id)}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  selected
                    ? "border-[#0B1221] bg-[#C8FF00]/20 ring-2 ring-[#0B1221]/10"
                    : "border-[#E5E1D8] bg-[#F8F7F4]/70 hover:border-[#0B1221]/35 hover:bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xl leading-none">{item.emoji}</span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected
                        ? "border-[#0B1221] bg-[#0B1221] text-[#C8FF00]"
                        : "border-[#D5D0C3] bg-white text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-[#0F172A] mt-2.5 leading-snug">
                  {item.label}
                </p>
                <p className="text-xs text-[#525B6D] mt-1 leading-relaxed">{item.sublabel}</p>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#E5E1D8]">
          <p className="text-xs font-semibold text-[#525B6D]">
            {comfortRadar.respondedMembers}/{comfortRadar.totalMembers} friends checked in privately
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              onNextGame("wheel");
            }}
            className="btn-tactile-navy inline-flex items-center gap-2 rounded-xl bg-[#0B1221] px-5 py-2.5 text-xs font-bold text-[#C8FF00] cursor-pointer"
          >
            <span>Next: Tie-Breaker Wheel</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right: Anonymous Squad Comfort Radar */}
      <div className="lg:col-span-5 rounded-[28px] border border-white/10 bg-[#070B14] p-6 sm:p-7 text-white space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00] text-[#070B14]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00]">
              Anonymous Group Radar
            </p>
            <h3 className="font-display text-lg font-extrabold">
              Checks before locking {winningAdventure.name}
            </h3>
          </div>
        </div>

        {comfortRadar.signals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center space-y-2">
            <Sparkles className="h-5 w-5 mx-auto text-[#C8FF00]" />
            <p className="text-xs text-white/75 leading-relaxed">
              No guardrails flagged yet. Tap any card on the left — your group sees only anonymous
              counts and what official details to verify.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {comfortRadar.signals.map((sig) => (
              <div
                key={sig.id}
                className={`rounded-2xl border p-4 space-y-2 ${
                  sig.affectsWinningAdventure
                    ? "border-[#C8FF00]/45 bg-[#C8FF00]/10"
                    : "border-white/10 bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{sig.emoji}</span>
                    <span>{sig.label}</span>
                  </span>
                  <span className="rounded-full bg-[#C8FF00] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#070B14] shrink-0">
                    {sig.count} {sig.count === 1 ? "friend" : "friends"}
                  </span>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">{sig.checkAction}</p>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 flex items-start gap-2.5 text-[11px] text-white/65 leading-relaxed">
          <AlertCircle className="h-4 w-4 text-[#C8FF00] shrink-0 mt-0.5" />
          <span>
            TripSync highlights anonymous group questions only—it never provides medical, safety,
            or eligibility clearance. Always review official operator rules on Bucketlistt.
          </span>
        </div>
      </div>
    </div>
  );
}
