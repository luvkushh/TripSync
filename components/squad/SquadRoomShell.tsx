"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, Shuffle, Sparkles, Users } from "lucide-react";
import { AVATAR_PRESETS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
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
import { SquadRoastGame } from "./games/SquadRoastGame";
import { TieBreakerWheelGame } from "./games/TieBreakerWheelGame";
import { DatesAndBoardingPass } from "./games/DatesAndBoardingPass";
import { SquadPhotoVault } from "./games/SquadPhotoVault";

const DOCK_TABS: { id: SquadGameId; emoji: string; label: string }[] = [
  { id: "lobby", emoji: "🏠", label: "Lobby" },
  { id: "swipe", emoji: "1️⃣", label: "Dare ya Bail" },
  { id: "budget", emoji: "2️⃣", label: "Budget" },
  { id: "roast", emoji: "3️⃣", label: "Roast" },
  { id: "pass", emoji: "🎫", label: "Boarding Pass" },
  { id: "vault", emoji: "📸", label: "Trip Dump" },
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
      const viaInviteLink =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("ref") === "friend";
      void trackEvent("friend_joined", {
        properties: {
          room_code: normalizedCode,
          via_invite_link: viaInviteLink,
        },
      });
      sfx.win();
      triggerConfetti();
      setActiveTab("swipe");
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
        <Loader2 className="h-8 w-8 animate-spin text-[#0B1020] mb-3" />
        <p className="font-display text-lg font-extrabold text-[#0B1020]">
          Opening Squad Room {normalizedCode}...
        </p>
      </main>
    );
  }

  if (error || !room || !summary) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="max-w-md rounded-[30px] border-2 border-[#0B1020] bg-white p-8 space-y-4 shadow-md">
          <div className="text-4xl">🗺️</div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1020]">
            Room &ldquo;{normalizedCode}&rdquo; not found
          </h1>
          <p className="text-sm text-[#525B6D]">
            Check the 6-char code or open a fresh private squad room in 4 seconds!
          </p>
          <Link
            href="/squad"
            className="btn-tactile-coral inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-sm font-extrabold text-white"
          >
            <Users className="h-4 w-4" />
            <span>Start 5-Sec Squad Room</span>
          </Link>
        </div>
      </main>
    );
  }

  // Friend opened WhatsApp invite link directly — ultra-fast 1-field join!
  if (!currentMember) {
    const selectedAvatar = AVATAR_PRESETS[joinAvatarIdx];
    return (
      <main className="flex-1 bg-adventure-dots py-10 px-4">
        <div className="mx-auto max-w-md rounded-[30px] border-2 border-[#0B1020] bg-white p-6 sm:p-7 shadow-[0_10px_0_rgba(11,16,32,0.12)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
            🎉 YOU&apos;RE DARED · ROOM {room.code}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1020] mt-3">
            Join &ldquo;{room.name}&rdquo;
          </h1>
          <p className="text-xs text-[#525B6D] mt-1">
            {room.members.length} friend{room.members.length > 1 ? "s are" : " is"} waiting inside.
            Drop your name &amp; jump straight into Round 1!
          </p>

          <form onSubmit={handleJoinDirect} className="mt-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  setJoinAvatarIdx((i) => (i + 1) % AVATAR_PRESETS.length);
                }}
                title="Tap to shuffle avatar"
                style={{ backgroundColor: selectedAvatar.color }}
                className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0B1020] text-2xl cursor-pointer"
              >
                <span>{selectedAvatar.emoji}</span>
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                  <Shuffle className="h-2.5 w-2.5" />
                </span>
              </button>
              <input
                type="text"
                required
                autoFocus
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                maxLength={24}
                placeholder="Your first name..."
                className="flex-1 h-13 rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 text-base font-extrabold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={joining}
              className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] text-base font-extrabold text-white cursor-pointer"
            >
              <Sparkles className="h-5 w-5 text-[#C8FF00]" />
              <span>{joining ? "Joining..." : "Join & Play Round 1 →"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full overflow-x-clip bg-adventure-dots pb-16">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Live Floating Reaction Banner */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-sm">
        <AnimatePresence>
          {toastReaction && (
            <motion.div
              key={toastReaction.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.92 }}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#C8FF00] bg-[#0B1020] px-4 py-3 text-white shadow-xl"
            >
              <span className="text-xl">{toastReaction.emoji}</span>
              <span className="text-xs font-extrabold">{toastReaction.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Guided 3-Step Dock + Boarding Pass + Trip Dump */}
      <div className="sticky top-16 z-30 border-b border-[#E6E1D6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
            {DOCK_TABS.map((tab) => {
              const isActive =
                activeTab === tab.id || (activeTab === "wheel" && tab.id === "pass");
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    handleSelectGame(tab.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0B1020] text-[#C8FF00] shadow-xs"
                      : "bg-[#FAF9F6] text-[#525B6D] hover:bg-[#F0EDE5] hover:text-[#0B1020]"
                  }`}
                >
                  <span>{tab.emoji}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <span className="rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1.5 font-mono text-[11px] font-extrabold text-[#0B1020]">
              {currentMember.avatar} {currentMember.name}
            </span>
            <Link
              href="/squad"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#525B6D] hover:text-[#0B1020]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Switch</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Active View */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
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

            {activeTab === "roast" && (
              <SquadRoastGame
                room={room}
                currentMember={currentMember}
                summary={summary}
                onVoteRoast={async (promptId: string, targetId: string) => {
                  await runAction({
                    action: "roast",
                    promptId,
                    voterId: currentMember.id,
                    targetId,
                  });
                }}
                onNextGame={handleSelectGame}
                onCelebrate={triggerConfetti}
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
                onSelectGame={handleSelectGame}
                onCelebrate={triggerConfetti}
              />
            )}

            {activeTab === "vault" && (
              <SquadPhotoVault
                room={room}
                currentMember={currentMember}
                summary={summary}
                onCelebrate={triggerConfetti}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
