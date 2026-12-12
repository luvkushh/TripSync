"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Flame, Sparkles } from "lucide-react";
import { ROAST_PROMPTS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import type {
  ComputedSquadSummary,
  SquadGameId,
  SquadMember,
  SquadRoom,
} from "@/types/squad";

interface SquadRoastGameProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onVoteRoast: (promptId: string, targetMemberId: string) => Promise<void>;
  onNextGame: (game: SquadGameId) => void;
  onCelebrate: () => void;
}

export function SquadRoastGame({
  room,
  currentMember,
  summary,
  onVoteRoast,
  onNextGame,
  onCelebrate,
}: SquadRoastGameProps) {
  const [promptIdx, setPromptIdx] = useState(0);
  const prompt = ROAST_PROMPTS[promptIdx];
  const promptVotes = room.roasts[prompt.id] ?? {};
  const myVote = promptVotes[currentMember.id] ?? null;

  const totalVotesForPrompt = Object.keys(promptVotes).length;
  const countsByMember = new Map<string, number>();
  for (const targetId of Object.values(promptVotes)) {
    countsByMember.set(targetId, (countsByMember.get(targetId) ?? 0) + 1);
  }

  const handleVote = async (targetId: string) => {
    sfx.pop();
    await onVoteRoast(prompt.id, targetId);
    if (promptIdx === ROAST_PROMPTS.length - 1) {
      void trackEvent("game_completed", {
        properties: { game: "squad_roast_titles", room_code: room.code },
      });
      sfx.win();
      onCelebrate();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: Voting Arena */}
      <div className="lg:col-span-7 rounded-[30px] border-2 border-[#0B1020] bg-white p-5 sm:p-7 shadow-[0_10px_0_rgba(11,16,32,0.1)]">
        <div className="flex items-center justify-between gap-2 mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE7F3] border border-[#F472B6] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#0B1020]">
            😂 GAME 03 · SQUAD ROAST TITLES
          </span>
          <span className="font-mono text-xs font-extrabold text-[#525B6D]">
            Round {promptIdx + 1} / {ROAST_PROMPTS.length}
          </span>
        </div>

        {/* Prompt Card */}
        <motion.div
          key={prompt.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#0B1020] p-5 sm:p-6 text-white mb-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-3xl">{prompt.roastEmoji}</span>
            <span className="rounded-full bg-[#C8FF00]/20 border border-[#C8FF00]/40 px-3 py-1 text-[11px] font-bold text-[#C8FF00]">
              Roast Title: {prompt.roastTitle}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
            {prompt.question}
          </h2>
          <p className="text-sm text-white/75 mt-1.5">{prompt.hinglishSub}</p>
        </motion.div>

        {/* Tap a Squad Member to Crown */}
        <div className="grid gap-3 sm:grid-cols-2">
          {room.members.map((member) => {
            const votes = countsByMember.get(member.id) ?? 0;
            const pct =
              totalVotesForPrompt > 0 ? Math.round((votes / totalVotesForPrompt) * 100) : 0;
            const picked = myVote === member.id;

            return (
              <motion.button
                key={member.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => void handleVote(member.id)}
                className={`relative overflow-hidden text-left rounded-2xl border-2 p-3.5 transition-all cursor-pointer ${
                  picked
                    ? "border-[#0B1020] bg-[#C8FF00]/25 shadow-[0_4px_0_#0B1020]"
                    : "border-[#E6E1D6] bg-[#FAF9F6] hover:border-[#0B1020]/40 hover:bg-white"
                }`}
              >
                {totalVotesForPrompt > 0 && (
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#C8FF00]/30"
                  />
                )}

                <div className="relative flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      style={{ backgroundColor: member.color }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0B1020]/15 text-2xl"
                    >
                      {member.avatar}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#0B1020] truncate">
                        {member.name}
                      </p>
                      <p className="text-[11px] font-medium text-[#525B6D] truncate">
                        {member.vibeTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {totalVotesForPrompt > 0 && (
                      <span className="font-mono text-xs font-extrabold text-[#0B1020]">
                        {pct}%
                      </span>
                    )}
                    {picked && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Navigation Footer */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={promptIdx === 0}
            onClick={() => {
              sfx.pop();
              setPromptIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E6E1D6] bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1020] disabled:opacity-40 hover:bg-[#FAF9F6] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </button>

          {promptIdx < ROAST_PROMPTS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setPromptIdx((i) => Math.min(ROAST_PROMPTS.length - 1, i + 1));
              }}
              className="btn-tactile-navy inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-5 py-2.5 text-xs font-extrabold text-[#C8FF00] cursor-pointer"
            >
              <span>Next Roast Round</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                onNextGame("wheel");
              }}
              className="btn-tactile-coral inline-flex items-center gap-1.5 rounded-xl bg-[#F24822] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              <span>Next: Spin the Wheel 🎡</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Live Squad Roast Titles Wall */}
      <div className="lg:col-span-5 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1020] text-[#C8FF00]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1020]">
              Squad Roast Titles
            </h3>
            <p className="text-[11px] text-[#525B6D]">
              Printed live on your shareable Boarding Pass!
            </p>
          </div>
        </div>

        {summary.roastTitles.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9F6] border border-dashed border-[#D5D0C3] p-5 text-center text-xs text-[#525B6D]">
            <Flame className="h-5 w-5 mx-auto mb-2 text-[#F24822]" />
            Tap a friend&apos;s card on the left to crown their Squad Roast Title!
          </div>
        ) : (
          <div className="space-y-2.5">
            {summary.roastTitles.map((r) => (
              <div
                key={r.roastTitle}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E6E1D6] text-xl shadow-2xs">
                    {r.roastEmoji}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0B1020] truncate">
                      {r.roastTitle}
                    </p>
                    <p className="text-xs font-semibold text-[#525B6D] truncate">
                      Crowned: {r.avatar} {r.memberName}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#C8FF00] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0B1020] shrink-0">
                  {r.votes} vote{r.votes > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
