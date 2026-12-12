"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Crown,
  Dices,
  Flame,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { CONFESSION_PRESETS, QUICK_REACTIONS } from "@/data/squadGames";
import { sfx } from "@/lib/sound/sfx";
import type { ComputedSquadSummary, SquadGameId, SquadMember, SquadRoom } from "@/types/squad";

interface SquadLobbyViewProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onSelectGame: (game: SquadGameId) => void;
  onAddDemoSquad: () => Promise<void>;
  onSendReaction: (emoji: string, message: string) => Promise<void>;
  onSendConfession: (text: string) => Promise<void>;
  addingDemo: boolean;
}

const STEP_CARDS: {
  id: SquadGameId;
  step: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "swipe",
    step: "STEP 01",
    title: "Dare ya Bail",
    subtitle: "Swipe real Bucketlistt adventures independently & unlock Safe-Mode backups.",
    icon: Flame,
  },
  {
    id: "budget",
    step: "STEP 02",
    title: "Secret Budget Poker",
    subtitle: "Hidden budget cards reveal only the safe group spend & 10% lock zone.",
    icon: Wallet,
  },
  {
    id: "shield",
    step: "STEP 03",
    title: "Cold Feet Shield",
    subtitle: "Flag fears or safety questions anonymously — zero names shown.",
    icon: ShieldCheck,
  },
  {
    id: "wheel",
    step: "STEP 04",
    title: "Tie-Breaker Wheel",
    subtitle: "Neck-and-neck between two adventures? One spin settles it cleanly.",
    icon: Dices,
  },
  {
    id: "pass",
    step: "FINALE",
    title: "Squad Adventure Pass",
    subtitle: "Weekend overlap heatmap, Pinky Promise & official Bucketlistt handoff.",
    icon: Ticket,
  },
];

export function SquadLobbyView({
  room,
  currentMember,
  summary,
  onSelectGame,
  onAddDemoSquad,
  onSendReaction,
  onSendConfession,
  addingDemo,
}: SquadLobbyViewProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confessionText, setConfessionText] = useState("");
  const [confessionSent, setConfessionSent] = useState(false);

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/squad/${room.code}` : "";

  const handleCopyCode = async () => {
    sfx.pop();
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    sfx.pop();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleWhatsAppShare = () => {
    sfx.pop();
    const text = `Join our private TripSync adventure room "${room.name}"!\n\nRoom Code: ${room.code}\nMatch adventures, find our safe budget & lock a weekend: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleConfessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confessionText.trim()) return;
    sfx.pop();
    await onSendConfession(confessionText.trim());
    setConfessionText("");
    setConfessionSent(true);
    setTimeout(() => setConfessionSent(false), 2000);
  };

  const hasDemoFriends = room.members.some((m) => m.isDemo);

  return (
    <div className="space-y-6">
      {/* Top Invite & Roster Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[28px] bg-[#070B14] p-6 sm:p-7 text-white shadow-xl border border-white/10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                <Lock className="h-3 w-3" />
                Private Squad Lobby
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-2.5 leading-tight">
                {room.name}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-2.5 rounded-2xl bg-[#C8FF00] px-4 py-2.5 text-[#070B14] hover:bg-[#B5E800] transition-colors cursor-pointer"
            >
              <div className="text-left">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-70">
                  ROOM CODE
                </p>
                <p className="font-mono text-xl font-extrabold tracking-widest leading-none">
                  {room.code}
                </p>
              </div>
              {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-[#070B14] hover:brightness-95 transition-all cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Invite on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-[#C8FF00]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedLink ? "Link Copied!" : "Copy Invite Link"}</span>
            </button>

            {!hasDemoFriends && (
              <button
                type="button"
                disabled={addingDemo}
                onClick={() => {
                  sfx.win();
                  void onAddDemoSquad();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-4 py-2.5 text-xs font-bold text-[#C8FF00] hover:bg-[#C8FF00]/20 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Bot className="h-4 w-4" />
                <span>{addingDemo ? "Adding..." : "Testing Solo? Add 3 Demo Friends"}</span>
              </button>
            )}
          </div>

          {/* Quick Reactions */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-2.5">
              Nudge the squad:
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_REACTIONS.map((rx) => (
                <button
                  key={rx.emoji}
                  type="button"
                  onClick={() => {
                    sfx.poke();
                    void onSendReaction(rx.emoji, `${currentMember.name}: ${rx.message}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] border border-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                >
                  <span>{rx.emoji}</span>
                  <span className="hidden sm:inline">{rx.message}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Squad Roster */}
        <div className="lg:col-span-5 rounded-[28px] border border-[#E5E1D8] bg-white p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0F172A]" />
                <h2 className="font-display text-base font-extrabold text-[#0F172A]">
                  In The Room ({room.members.length})
                </h2>
              </div>
              {summary.committedCount > 0 && (
                <span className="rounded-full bg-[#C8FF00] px-2.5 py-1 text-[11px] font-bold text-[#070B14]">
                  {summary.committedCount}/{room.members.length} Locked In
                </span>
              )}
            </div>

            <div className="space-y-2 max-h-[215px] overflow-y-auto pr-1">
              {room.members.map((member) => {
                const isMe = member.id === currentMember.id;
                return (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between rounded-2xl border p-2.5 ${
                      isMe ? "border-[#0B1221]/30 bg-[#F8F7F4]" : "border-[#E5E1D8] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: member.color }}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl"
                      >
                        {member.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-[#0F172A] truncate">
                            {member.name}
                          </p>
                          {isMe && (
                            <span className="rounded-md bg-[#0B1221] px-1.5 py-0.5 text-[9px] font-bold text-[#C8FF00]">
                              YOU
                            </span>
                          )}
                          {member.isHost && (
                            <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          )}
                          {member.isDemo && (
                            <span className="rounded-md bg-[#EFECE6] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#525B6D]">
                              DEMO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#525B6D] truncate">{member.vibeTitle}</p>
                      </div>
                    </div>

                    {member.committedAt ? (
                      <span className="rounded-full bg-[#0B1221] px-2.5 py-1 text-[10px] font-bold text-[#C8FF00]">
                        IN
                      </span>
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-100 mr-1.5" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E5E1D8] flex items-center justify-between text-xs">
            <span className="font-medium text-[#525B6D]">Current Top Adventure</span>
            <span className="font-bold text-[#0F172A]">{summary.winningAdventure.name}</span>
          </div>
        </div>
      </div>

      {/* Sleek Step Cards Grid (Editorial, not pastel cartoon boxes) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#0F172A]">
              Decision Room Steps
            </h2>
            <p className="text-xs text-[#525B6D] mt-0.5">
              Jump into any step — every response updates your Squad Adventure Pass live.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              onSelectGame("swipe");
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#0B1221] px-4 py-2.5 text-xs font-bold text-[#C8FF00] hover:bg-[#162244] cursor-pointer"
          >
            <span>Start Step 01</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEP_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3 }}
                onClick={() => {
                  sfx.pop();
                  onSelectGame(card.id);
                }}
                className="group text-left rounded-3xl border border-[#E5E1D8] bg-white p-5 hover:border-[#0B1221] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1221] text-[#C8FF00] group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D]">
                      {card.step}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#525B6D] mt-1.5 leading-relaxed">{card.subtitle}</p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] group-hover:text-[#FF4D2A] transition-colors">
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Anonymous Blocker Note Box */}
      <div className="rounded-[28px] border border-[#E5E1D8] bg-white p-6">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1221] text-[#C8FF00]">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                  Anonymous Blocker Drop
                </h3>
                <p className="text-xs text-[#525B6D]">
                  Something holding you back? Drop a quick anonymous note — nobody sees your name.
                </p>
              </div>
            </div>

            <form onSubmit={handleConfessSubmit} className="flex gap-2">
              <input
                type="text"
                value={confessionText}
                onChange={(e) => setConfessionText(e.target.value)}
                maxLength={140}
                placeholder="Type an anonymous worry or constraint..."
                className="flex-1 rounded-xl border border-[#E5E1D8] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#8A92A3] focus:border-[#0B1221] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1221] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#162244] cursor-pointer shrink-0"
              >
                <Send className="h-3.5 w-3.5 text-[#C8FF00]" />
                <span>{confessionSent ? "Dropped!" : "Drop"}</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {CONFESSION_PRESETS.map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    void onSendConfession(preset.text);
                    setConfessionSent(true);
                    setTimeout(() => setConfessionSent(false), 1800);
                  }}
                  className="rounded-full bg-[#F8F7F4] border border-[#E5E1D8] px-3 py-1 text-[11px] font-semibold text-[#525B6D] hover:border-[#0B1221] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  + {preset.text}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#F8F7F4] p-4 border border-[#E5E1D8]">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D] mb-2">
              Anonymous Notes ({room.anonymousConfessions.length})
            </p>
            {room.anonymousConfessions.length === 0 ? (
              <p className="text-xs text-[#525B6D]">
                No anonymous blockers dropped yet. Tap a quick chip on the left if something is on
                your mind.
              </p>
            ) : (
              <ul className="space-y-2 max-h-32 overflow-y-auto">
                {room.anonymousConfessions.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl bg-white border border-[#E5E1D8] px-3 py-2 text-xs font-semibold text-[#0F172A]"
                  >
                    &ldquo;{item.text}&rdquo;
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
