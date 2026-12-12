"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Flame,
  MessageCircle,
  Send,
  ShieldQuestion,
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

const GUIDED_CARDS: {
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
    subtitle: "20s swipe + 3s POV drop hold",
    badge: "STEP 1",
    bg: "bg-[#DCFCE7] border-[#4ADE80]",
  },
  {
    id: "budget",
    emoji: "🃏",
    title: "Budget Poker",
    subtitle: "Secret budget + 10% Lock perk",
    badge: "STEP 2",
    bg: "bg-[#FEF3C7] border-[#FACC15]",
  },
  {
    id: "roast",
    emoji: "😂",
    title: "Roast Titles",
    subtitle: "3 hilarious 15s squad votes",
    badge: "STEP 3",
    bg: "bg-[#FCE7F3] border-[#F472B6]",
  },
  {
    id: "pass",
    emoji: "🎫",
    title: "Boarding Pass",
    subtitle: "Download PNG + 10% Slots CTA",
    badge: "FINALE",
    bg: "bg-[#FFE6DC] border-[#F24822]",
  },
  {
    id: "vault",
    emoji: "📸",
    title: "Trip Dump Vault",
    subtitle: "All squad photos in 1 place!",
    badge: "MEMORIES",
    bg: "bg-[#DBEAFE] border-[#60A5FA]",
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
  const [showConfessionBox, setShowConfessionBox] = useState(false);
  const [confessionText, setConfessionText] = useState("");
  const [confessionSent, setConfessionSent] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/squad/${room.code}?ref=friend`
      : "";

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
    const text = `🏔️ Join our private TripSync squad room "${room.name}"!\n\nRoom Code: ${room.code}\nPlay 60-sec Bucketlistt games & lock our 10% slots: ${shareUrl}`;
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
    <div className="space-y-5">
      {/* Top Invite & 1-Tap Launch Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 min-w-0 rounded-[28px] border-2 border-[#0B1020] bg-[#0B1020] p-4 sm:p-6 text-white shadow-[0_8px_0_rgba(11,16,32,0.14)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
                🔒 Private Squad Room
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">
                {room.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-2 rounded-2xl bg-[#C8FF00] px-3.5 py-2 text-[#0B1020] hover:bg-[#B5E800] transition-colors cursor-pointer"
            >
              <div className="text-left">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-70">
                  CODE
                </p>
                <p className="font-mono text-lg font-extrabold tracking-widest leading-none">
                  {room.code}
                </p>
              </div>
              {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          {/* Primary Obvious Next Action — Zero Confusion */}
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              onSelectGame("swipe");
            }}
            className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white cursor-pointer"
          >
            <Flame className="h-5 w-5 text-[#C8FF00]" />
            <span>Start 60-Sec Squad Game (Step 1)</span>
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Compact Share + Solo Demo Row */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-[#0B1020] hover:brightness-95 transition-all cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Invite</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C8FF00]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? "Copied!" : "Copy Link"}</span>
            </button>

            {!hasDemoFriends && (
              <button
                type="button"
                disabled={addingDemo}
                onClick={() => {
                  sfx.win();
                  void onAddDemoSquad();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8FF00]/50 bg-[#C8FF00]/15 px-3.5 py-2 text-xs font-extrabold text-[#C8FF00] hover:bg-[#C8FF00]/25 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>{addingDemo ? "Adding..." : "Testing Solo? +3 Demo Friends"}</span>
              </button>
            )}
          </div>

          {/* Quick Emoji Pokes */}
          <div className="pt-3 border-t border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 shrink-0 mr-1">
              Poke:
            </span>
            {QUICK_REACTIONS.map((rx) => (
              <button
                key={rx.emoji}
                type="button"
                onClick={() => {
                  sfx.poke();
                  void onSendReaction(rx.emoji, `${currentMember.name}: ${rx.message}`);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
              >
                <span>{rx.emoji}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Squad Roster */}
        <div className="lg:col-span-5 min-w-0 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0B1020]" />
                <h3 className="font-display text-base font-extrabold text-[#0B1020]">
                  Squad ({room.members.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onSelectGame("vault");
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-extrabold text-[#0B1020] hover:brightness-95 cursor-pointer"
              >
                <Camera className="h-3 w-3" />
                <span>Trip Dump</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              {room.members.map((member) => {
                const isMe = member.id === currentMember.id;
                return (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between rounded-2xl border p-2.5 ${
                      isMe ? "border-[#0B1020] bg-[#FAF9F6]" : "border-[#E6E1D6] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: member.color }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0B1020]/15 text-lg"
                      >
                        {member.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-extrabold text-[#0B1020] truncate">
                            {member.name}
                          </p>
                          {isMe && (
                            <span className="rounded bg-[#0B1020] px-1.5 py-0.5 text-[9px] font-bold text-[#C8FF00]">
                              YOU
                            </span>
                          )}
                          {member.isHost && <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                          {member.isDemo && (
                            <span className="rounded bg-[#F0EDE5] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#525B6D]">
                              DEMO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#525B6D] truncate">{member.vibeTitle}</p>
                      </div>
                    </div>

                    {member.committedAt ? (
                      <span className="rounded-full bg-[#C8FF00] px-2 py-0.5 text-[10px] font-extrabold text-[#0B1020]">
                        🤙 IN
                      </span>
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-100 mr-1" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#E6E1D6] flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#525B6D]">Leading Pick:</span>
            <span className="font-extrabold text-[#0B1020] truncate">
              {summary.winningAdventure.emoji} {summary.winningAdventure.name}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Guided Steps Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {GUIDED_CARDS.map((card) => (
          <motion.button
            key={card.id}
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              sfx.pop();
              onSelectGame(card.id);
            }}
            className={`text-left rounded-3xl border-2 p-4 transition-shadow hover:shadow-md cursor-pointer ${card.bg}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{card.emoji}</span>
              <span className="rounded-full bg-[#0B1020] px-2 py-0.5 font-mono text-[9px] font-bold text-[#C8FF00]">
                {card.badge}
              </span>
            </div>
            <h4 className="font-display text-sm font-extrabold text-[#0B1020]">{card.title}</h4>
            <p className="text-[11px] text-[#121726]/75 mt-0.5 leading-snug">{card.subtitle}</p>
          </motion.button>
        ))}
      </div>

      {/* Collapsible Anonymous Cold Feet Confession Drawer (Zero Mobile Clutter!) */}
      <div className="rounded-3xl border border-[#E6E1D6] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => {
            sfx.pop();
            setShowConfessionBox((v) => !v);
          }}
          className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-[#FAF9F6] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B1020] text-[#C8FF00]">
              <ShieldQuestion className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold text-[#0B1020]">
                Scared of heights or tight on cash? Drop an anonymous note 🫣
              </p>
              <p className="text-[11px] text-[#525B6D]">
                {room.anonymousConfessions.length > 0
                  ? `${room.anonymousConfessions.length} secret note(s) in this room`
                  : "Optional — nobody ever sees your name"}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#525B6D] transition-transform ${
              showConfessionBox ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {showConfessionBox && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#E6E1D6]"
            >
              <div className="p-5 space-y-3 bg-[#FAF9F6]/60">
                <form onSubmit={handleConfessSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={confessionText}
                    onChange={(e) => setConfessionText(e.target.value)}
                    maxLength={140}
                    placeholder="Drop an anonymous worry..."
                    className="flex-1 rounded-xl border border-[#E6E1D6] bg-white px-3.5 py-2.5 text-sm text-[#0B1020] focus:border-[#0B1020] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-4 py-2.5 text-xs font-extrabold text-[#C8FF00] cursor-pointer shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{confessionSent ? "Dropped!" : "Send"}</span>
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
                      className="rounded-full bg-white border border-[#E6E1D6] px-2.5 py-1 text-[11px] font-semibold text-[#525B6D] hover:border-[#0B1020] hover:text-[#0B1020] cursor-pointer"
                    >
                      + {preset.text}
                    </button>
                  ))}
                </div>

                {room.anonymousConfessions.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {room.anonymousConfessions.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-white border border-[#E6E1D6] px-3 py-2 text-xs font-semibold text-[#0B1020]"
                      >
                        🤫 &ldquo;{item.text}&rdquo;
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
