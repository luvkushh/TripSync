"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  Dices,
  Flame,
  Home,
  Loader2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { AVATAR_PRESETS } from "@/data/squadGames";
import {
  fetchSquadRoomApi,
  getSavedMemberId,
  postSquadActionApi,
} from "@/lib/squad/client";
import { computeSquadSummary } from "@/lib/squad/summary";
import { sfx } from "@/lib/sound/sfx";
import type {
  BudgetTierId,
  SquadGameId,
  SquadRoom,
  SwipeChoice,
} from "@/types/squad";
import { ConfettiBurst } from "./ConfettiBurst";
import { SquadLobbyView } from "./SquadLobbyView";
import { DareOrBailGame } from "./games/DareOrBailGame";
import { BudgetPokerGame } from "./games/BudgetPokerGame";
import { ColdFeetShieldGame } from "./games/ColdFeetShieldGame";
import { TieBreakerWheelGame } from "./games/TieBreakerWheelGame";
import { DatesAndBoardingPass } from "./games/DatesAndBoardingPass";

const DOCK_TABS: {
  id: SquadGameId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "lobby", label: "Lobby", icon: Home },
  { id: "swipe", label: "Dare ya Bail", icon: Flame },
  { id: "budget", label: "Budget Poker", icon: Wallet },
  { id: "shield", label: "Cold Feet Shield", icon: ShieldCheck },
  { id: "wheel", label: "Tie-Breaker", icon: Dices },
  { id: "pass", label: "Adventure Pass", icon: Ticket },
];

export function SquadRoomShell({ code }: { code: string }) {
  const normalizedCode = code.toUpperCase();
  const [room, setRoom] = useState<SquadRoom | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [memberId, setMemberId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SquadGameId>("lobby");
  const [confettiKey, setConfettiKey] = useState(0);
  const [addingDemo, setAddingDemo] = useState(false);

  const [joinName, setJoinName] = useState("");
  const [joinAvatarIdx, setJoinAvatarIdx] = useState(1);
  const [joining, setJoining] = useState(false);

  const [toastReaction, setToastReaction] = useState<{
    id: string;
    emoji: string;
    message: string;
  } | null>(null);
  const lastSeenReactionIdRef = useRef<string | null>(null);

  const triggerConfetti = useCallback(() => {
    setConfettiKey((k) => k + 1);
  }, []);

  const syncRoom = useCallback(async () => {
    try {
      const fetched = await fetchSquadRoomApi(normalizedCode);
      setRoom(fetched);
      setError("");

      const latest = fetched.reactions[fetched.reactions.length - 1];
      if (latest && latest.id !== lastSeenReactionIdRef.current) {
        if (lastSeenReactionIdRef.current !== null) {
          setToastReaction({
            id: latest.id,
            emoji: latest.emoji,
            message: latest.message,
          });
        }
        lastSeenReactionIdRef.current = latest.id;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load squad room.");
    } finally {
      setLoading(false);
    }
  }, [normalizedCode]);

  useEffect(() => {
    setMemberId(getSavedMemberId(normalizedCode));
    void syncRoom();

    const interval = setInterval(() => {
      void syncRoom();
    }, 2500);
    return () => clearInterval(interval);
  }, [normalizedCode, syncRoom]);

  useEffect(() => {
    if (!toastReaction) return;
    const t = setTimeout(() => setToastReaction(null), 3200);
    return () => clearTimeout(t);
  }, [toastReaction]);

  const currentMember = useMemo(() => {
    if (!room || !memberId) return null;
    return room.members.find((m) => m.id === memberId) ?? null;
  }, [room, memberId]);

  const summary = useMemo(() => {
    if (!room) return null;
    return computeSquadSummary(room);
  }, [room]);

  const runAction = async (payload: Record<string, unknown>) => {
    const res = await postSquadActionApi(normalizedCode, payload);
    setRoom(res.room);
    if (res.member?.id) {
      setMemberId(res.member.id);
    }
    const latest = res.room.reactions[res.room.reactions.length - 1];
    if (latest && latest.id !== lastSeenReactionIdRef.current) {
      lastSeenReactionIdRef.current = latest.id;
      setToastReaction({ id: latest.id, emoji: latest.emoji, message: latest.message });
    }
  };

  const handleJoinDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinName.trim()) return;
    setJoining(true);
    try {
      const preset = AVATAR_PRESETS[joinAvatarIdx];
      await runAction({
        action: "join",
        name: joinName.trim(),
        avatar: preset.emoji,
        vibeTitle: preset.vibeTitle,
        color: preset.color,
      });
      sfx.win();
      triggerConfetti();
    } finally {
      setJoining(false);
    }
  };

  const handleSelectGame = (game: SquadGameId) => {
    setActiveTab(game);
    void runAction({ action: "set_game", game });
  };

  const handleAddDemoSquad = async () => {
    setAddingDemo(true);
    try {
      await runAction({ action: "add_demo_squad" });
      triggerConfetti();
    } finally {
      setAddingDemo(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B1221] mb-3" />
        <p className="font-display text-lg font-extrabold text-[#0F172A]">
          Opening Squad Room {normalizedCode}...
        </p>
      </main>
    );
  }

  if (error || !room || !summary) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="max-w-md rounded-[28px] border border-[#E5E1D8] bg-white p-8 space-y-4 shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFECE6] text-[#0B1221]">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
            Room &ldquo;{normalizedCode}&rdquo; not found
          </h1>
          <p className="text-sm text-[#525B6D]">
            Double-check the 6-character code or launch a fresh private squad room in 5 seconds.
          </p>
          <Link
            href="/squad"
            className="btn-tactile-coral inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#FF4D2A] px-6 text-sm font-bold text-white"
          >
            <Users className="h-4 w-4" />
            <span>Create or Join a Squad</span>
          </Link>
        </div>
      </main>
    );
  }

  if (!currentMember) {
    const selectedAvatar = AVATAR_PRESETS[joinAvatarIdx];
    return (
      <main className="flex-1 bg-[#F8F7F4] py-12 px-4">
        <div className="mx-auto max-w-md rounded-[32px] border border-[#E5E1D8] bg-white p-6 sm:p-8 shadow-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1221] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00]">
            Invited · Room {room.code}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-3">
            Join &ldquo;{room.name}&rdquo;
          </h1>
          <p className="text-sm text-[#525B6D] mt-1">
            {room.members.length} friend{room.members.length > 1 ? "s are" : " is"} already inside.
            Enter your nickname &amp; pick an icon to jump in.
          </p>

          <form onSubmit={handleJoinDirect} className="mt-6 space-y-5">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#525B6D] mb-1.5">
                Your Nickname
              </label>
              <input
                type="text"
                required
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                maxLength={24}
                placeholder="e.g. Priya, Rahul..."
                className="w-full rounded-2xl border border-[#E5E1D8] bg-[#F8F7F4] px-4 py-3 text-base font-bold text-[#0F172A] focus:border-[#0B1221] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#525B6D]">
                  Pick Your Icon
                </label>
                <span className="text-xs font-bold text-[#0F172A]">
                  {selectedAvatar.emoji} {selectedAvatar.vibeTitle}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_PRESETS.map((item, idx) => (
                  <button
                    key={item.vibeTitle}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setJoinAvatarIdx(idx);
                    }}
                    style={{ backgroundColor: idx === joinAvatarIdx ? item.color : undefined }}
                    className={`rounded-2xl border py-2.5 text-center transition-all cursor-pointer ${
                      idx === joinAvatarIdx
                        ? "border-[#0B1221] ring-2 ring-[#0B1221]/15"
                        : "border-[#E5E1D8] bg-[#F8F7F4]"
                    }`}
                  >
                    <span className="text-2xl">{item.emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={joining}
              className="btn-tactile-coral w-full inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#FF4D2A] text-sm font-bold text-white cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{joining ? "Joining..." : "Jump Into Squad Room"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#F8F7F4] pb-20">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Live Floating Reaction Banner */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-sm">
        <AnimatePresence>
          {toastReaction && (
            <motion.div
              key={toastReaction.id}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#C8FF00]/50 bg-[#070B14] px-4 py-3 text-white shadow-2xl"
            >
              <span className="text-lg">{toastReaction.emoji}</span>
              <span className="text-xs font-bold">{toastReaction.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Editorial Step Dock */}
      <div className="sticky top-16 sm:top-[72px] z-30 border-b border-[#E5E1D8] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {DOCK_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    handleSelectGame(tab.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0B1221] text-[#C8FF00] shadow-xs"
                      : "text-[#525B6D] hover:bg-[#F8F7F4] hover:text-[#0F172A]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <span className="rounded-xl bg-[#F8F7F4] border border-[#E5E1D8] px-3 py-1.5 font-mono text-[11px] font-bold text-[#0F172A]">
              {currentMember.avatar} {currentMember.name}
            </span>
            <Link
              href="/squad"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#525B6D] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Switch</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Active Step Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === "lobby" && (
              <SquadLobbyView
                room={room}
                currentMember={currentMember}
                summary={summary}
                onSelectGame={handleSelectGame}
                onAddDemoSquad={handleAddDemoSquad}
                onSendReaction={async (emoji, message) => {
                  await runAction({
                    action: "react",
                    memberId: currentMember.id,
                    emoji,
                    message,
                  });
                }}
                onSendConfession={async (text) => {
                  await runAction({ action: "confess", text });
                }}
                addingDemo={addingDemo}
              />
            )}

            {activeTab === "swipe" && (
              <DareOrBailGame
                room={room}
                currentMember={currentMember}
                summary={summary}
                onSwipe={async (experienceId: string, choice: SwipeChoice) => {
                  await runAction({
                    action: "swipe",
                    memberId: currentMember.id,
                    experienceId,
                    choice,
                  });
                }}
                onNextGame={handleSelectGame}
                onCelebrate={triggerConfetti}
              />
            )}

            {activeTab === "budget" && (
              <BudgetPokerGame
                room={room}
                currentMember={currentMember}
                summary={summary}
                onPickBudget={async (tierId: BudgetTierId) => {
                  await runAction({
                    action: "budget",
                    memberId: currentMember.id,
                    tierId,
                  });
                }}
                onToggleReveal={async (revealed: boolean) => {
                  await runAction({ action: "reveal_budget", revealed });
                }}
                onNextGame={handleSelectGame}
                onCelebrate={triggerConfetti}
              />
            )}

            {activeTab === "shield" && (
              <ColdFeetShieldGame
                room={room}
                currentMember={currentMember}
                summary={summary}
                onToggleComfort={async (signalId: string) => {
                  await runAction({
                    action: "comfort",
                    memberId: currentMember.id,
                    signalId,
                  });
                }}
                onNextGame={handleSelectGame}
              />
            )}

            {activeTab === "wheel" && (
              <TieBreakerWheelGame
                room={room}
                currentMember={currentMember}
                summary={summary}
                onSpin={async (experienceIds: string[]) => {
                  await runAction({
                    action: "spin",
                    memberName: currentMember.name,
                    experienceIds,
                  });
                }}
                onNextGame={handleSelectGame}
                onCelebrate={triggerConfetti}
              />
            )}

            {activeTab === "pass" && (
              <DatesAndBoardingPass
                room={room}
                currentMember={currentMember}
                summary={summary}
                onToggleWeekend={async (weekendId: string) => {
                  await runAction({
                    action: "weekend",
                    memberId: currentMember.id,
                    weekendId,
                  });
                }}
                onCommitPinkyPromise={async () => {
                  await runAction({
                    action: "commit",
                    memberId: currentMember.id,
                  });
                }}
                onCelebrate={triggerConfetti}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
