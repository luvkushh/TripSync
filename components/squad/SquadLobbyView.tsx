"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Check,
  Copy,
  Crown,
  Flame,
  MessageCircle,
  Send,
  ShieldQuestion,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { CONFESSION_PRESETS, QUICK_REACTIONS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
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

const GAME_CARDS: {
  id: SquadGameId;
  emoji: string;
  title: string;
  subtitle: string;
  badge: string;
  bg: string;
}[] = [
  {
    id: "swipe",
    emoji: "🪂",
    title: "Dare ya Bail?",
    subtitle: "3s POV thrill hold + instant Safe-Mode backup.",
    badge: "GAME 01",
    bg: "bg-[#DCFCE7] border-[#4ADE80]",
  },
  {
    id: "budget",
    emoji: "🃏",
    title: "Budget Poker",
    subtitle: "Hidden budget cards + Bucketlistt 10% lock reveal.",
    badge: "GAME 02",
    bg: "bg-[#FEF3C7] border-[#FACC15]",
  },
  {
    id: "roast",
    emoji: "😂",
    title: "Roast Titles",
    subtitle: "Crown your Ride-or-Die & 'Kal Dekhte Hain' Champ!",
    badge: "GAME 03",
    bg: "bg-[#FCE7F3] border-[#F472B6]",
  },
  {
    id: "wheel",
    emoji: "🎡",
    title: "Spin Wheel",
    subtitle: "Settle ties on the Bucketlistt roulette wheel!",
    badge: "GAME 04",
    bg: "bg-[#DBEAFE] border-[#60A5FA]",
  },
  {
    id: "pass",
    emoji: "🎫",
    title: "Boarding Pass",
    subtitle: "Lock weekend, 10% slots CTA & share to WhatsApp!",
    badge: "FINALE",
    bg: "bg-[#FFE6DC] border-[#F24822]",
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
    const text = `🏔️ Join our private ColdFeet squad room "${room.name}"!\n\nRoom Code: ${room.code}\nPlay 60-sec Bucketlistt adventure games & lock our 10% slots: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleConfessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confessionText.trim()) return;
    sfx.pop();
    const lower = confessionText.toLowerCase();
    const inferredReason =
      lower.includes("money") || lower.includes("budget") || lower.includes("cash") || lower.includes("₹")
        ? "Budget"
        : lower.includes("date") || lower.includes("leave") || lower.includes("weekend") || lower.includes("time")
          ? "Dates"
          : "Fear";
    void trackEvent("hesitation_logged", {
      properties: { reason: inferredReason, source: "confession_box", room_code: room.code },
    });
    await onSendConfession(confessionText.trim());
    setConfessionText("");
    setConfessionSent(true);
    setTimeout(() => setConfessionSent(false), 2000);
  };

  const hasDemoFriends = room.members.some((m) => m.isDemo);

  return (
    <div className="space-y-6">
      {/* Top Invite & Room Code Banner */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[28px] border-2 border-[#0B1020] bg-[#0B1020] p-5 sm:p-6 text-white shadow-[0_8px_0_rgba(11,16,32,0.14)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                🔒 Private Squad Lobby
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">
                {room.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="group flex items-center gap-2.5 rounded-2xl bg-[#C8FF00] px-4 py-2.5 text-[#0B1020] hover:bg-[#B5E800] transition-colors cursor-pointer"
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

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-[#0B1020] hover:brightness-95 transition-all cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Invite on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C8FF00]" /> : <Copy className="h-3.5 w-3.5" />}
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#C8FF00]/50 bg-[#C8FF00]/15 px-4 py-2.5 text-xs font-extrabold text-[#C8FF00] hover:bg-[#C8FF00]/25 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Bot className="h-4 w-4" />
                <span>{addingDemo ? "Adding..." : "Testing Solo? Add 3 Demo Friends"}</span>
              </button>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/55 mb-2">
              Poke the squad live:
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                >
                  <span className="text-sm">{rx.emoji}</span>
                  <span className="hidden sm:inline">{rx.message}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Squad Roster */}
        <div className="lg:col-span-5 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0B1020]" />
                <h3 className="font-display text-base font-extrabold text-[#0B1020]">
                  In The Room ({room.members.length})
                </h3>
              </div>
              {summary.committedCount > 0 && (
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                  🤙 {summary.committedCount}/{room.members.length} Locked
                </span>
              )}
            </div>

            <div className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
              {room.members.map((member) => {
                const isMe = member.id === currentMember.id;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-center justify-between rounded-2xl border p-2.5 ${
                      isMe ? "border-[#0B1020] bg-[#FAF9F6]" : "border-[#E6E1D6] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: member.color }}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0B1020]/15 text-xl"
                      >
                        {member.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-extrabold text-[#0B1020] truncate">
                            {member.name}
                          </p>
                          {isMe && (
                            <span className="rounded-md bg-[#0B1020] px-1.5 py-0.5 text-[9px] font-bold text-[#C8FF00]">
                              YOU
                            </span>
                          )}
                          {member.isHost && (
                            <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          )}
                          {member.isDemo && (
                            <span className="rounded-md bg-[#F0EDE5] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#525B6D]">
                              DEMO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-[#525B6D] truncate">
                          {member.vibeTitle}
                        </p>
                      </div>
                    </div>

                    {member.committedAt ? (
                      <span className="rounded-full bg-[#C8FF00] px-2.5 py-1 text-[10px] font-extrabold text-[#0B1020]">
                        🤙 IN!
                      </span>
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-100 mr-1" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E6E1D6] flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#525B6D] shrink-0">Leading Pick:</span>
            <span className="font-extrabold text-[#0B1020] truncate">
              {summary.winningAdventure.emoji} {summary.winningAdventure.name}
            </span>
          </div>
        </div>
      </div>

      {/* Choose an Adventure Game Grid */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#0B1020] flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#F24822]" />
              Pick a Mini-Game to Play
            </h3>
            <p className="text-xs text-[#525B6D] mt-0.5">
              Every round updates your live Bucketlistt Boarding Pass automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              onSelectGame("swipe");
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#F24822] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#DC3B17] cursor-pointer shadow-[0_2px_0_#B52A0B]"
          >
            <Flame className="h-3.5 w-3.5 text-[#C8FF00]" />
            <span>Start Game 01 →</span>
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {GAME_CARDS.map((card, i) => (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                sfx.pop();
                onSelectGame(card.id);
              }}
              className={`text-left rounded-3xl border-2 p-4 transition-shadow hover:shadow-md cursor-pointer flex flex-col justify-between ${card.bg}`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-2xl shadow-2xs">
                    {card.emoji}
                  </span>
                  <span className="rounded-full bg-[#0B1020] px-2 py-0.5 font-mono text-[9px] font-bold text-[#C8FF00]">
                    {card.badge}
                  </span>
                </div>
                <h4 className="font-display text-base font-extrabold text-[#0B1020]">
                  {card.title}
                </h4>
                <p className="text-xs text-[#121726]/80 mt-1 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1020]">
                <span>Play now</span>
                <span>→</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Anonymous "Cold Feet" Confession Box */}
      <div className="rounded-[28px] border-2 border-dashed border-[#0B1020]/25 bg-white/85 p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B1020] text-[#C8FF00]">
                <ShieldQuestion className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-extrabold text-[#0B1020]">
                  Anonymous &ldquo;Cold Feet&rdquo; Box 🫣
                </h3>
                <p className="text-xs text-[#525B6D]">
                  Scared of heights or tight on cash? Drop it anonymously — zero teasing!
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
                className="flex-1 rounded-xl border border-[#E6E1D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B1020] placeholder:text-[#8A92A3] focus:border-[#0B1020] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#16203A] cursor-pointer shrink-0"
              >
                <Send className="h-3.5 w-3.5 text-[#C8FF00]" />
                <span>{confessionSent ? "Dropped!" : "Drop Secret"}</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {CONFESSION_PRESETS.map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    void trackEvent("hesitation_logged", {
                      properties: {
                        reason: preset.reason,
                        source: "confession_preset",
                        room_code: room.code,
                      },
                    });
                    void onSendConfession(preset.text);
                    setConfessionSent(true);
                    setTimeout(() => setConfessionSent(false), 1800);
                  }}
                  className="rounded-full bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-[11px] font-semibold text-[#525B6D] hover:border-[#0B1020] hover:text-[#0B1020] transition-colors cursor-pointer"
                >
                  + {preset.text}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#FAF9F6] p-4 border border-[#E6E1D6]">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D] mb-2">
              Squad Secret Notes ({room.anonymousConfessions.length})
            </p>
            {room.anonymousConfessions.length === 0 ? (
              <p className="text-xs text-[#525B6D] italic">
                No secret blockers dropped yet. Tap a preset on the left if something is holding you back!
              </p>
            ) : (
              <ul className="space-y-2 max-h-32 overflow-y-auto">
                {room.anonymousConfessions.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl bg-white border border-[#E6E1D6] px-3 py-2 text-xs font-semibold text-[#0B1020]"
                  >
                    🤫 &ldquo;{item.text}&rdquo;
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            sfx.pop();
            onSelectGame("pass");
          }}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#525B6D] hover:text-[#0B1020] cursor-pointer"
        >
          <Ticket className="h-4 w-4 text-[#F24822]" />
          <span>Jump straight to Squad Boarding Pass →</span>
        </button>
      </div>
    </div>
  );
}
