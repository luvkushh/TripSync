"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, Lock, Shuffle, Sparkles, Users } from "lucide-react";
import { AVATAR_PRESETS, TRIP_NAME_PRESETS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { createSquadRoomApi, postSquadActionApi } from "@/lib/squad/client";
import { sfx } from "@/lib/sound/sfx";

export function SquadEntryView({
  initialCode = "",
  initialTripName = "",
}: {
  initialCode?: string;
  initialTripName?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join">(initialCode ? "join" : "create");

  const [nickname, setNickname] = useState("");
  const [tripName, setTripName] = useState(initialTripName || TRIP_NAME_PRESETS[0]);
  const [roomCode, setRoomCode] = useState(initialCode.toUpperCase());
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState(0);
  const [startingMood, setStartingMood] = useState<"cold_feet_browsing" | "ready_to_book">(
    "cold_feet_browsing"
  );
  const [showCustomize, setShowCustomize] = useState(Boolean(initialTripName));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const avatar = AVATAR_PRESETS[selectedAvatarIdx];

  const handleShuffleAvatar = () => {
    sfx.pop();
    setSelectedAvatarIdx((idx) => (idx + 1) % AVATAR_PRESETS.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = nickname.trim();
    if (!cleanName) {
      setError("Just drop your first name so your squad knows it's you!");
      return;
    }

    setIsSubmitting(true);
    try {
      void trackEvent("before_intent_logged", {
        properties: { mood: startingMood, source: "squad_entry" },
      });

      if (mode === "create") {
        const cleanTrip = tripName.trim() || "Rishikesh Full Send";
        const { room } = await createSquadRoomApi({
          tripName: cleanTrip,
          hostName: cleanName,
          avatar: avatar.emoji,
          vibeTitle: avatar.vibeTitle,
          color: avatar.color,
        });
        void trackEvent("room_created", {
          properties: { room_code: room.code, trip_name: cleanTrip, before_mood: startingMood },
        });
        sfx.win();
        router.push(`/squad/${room.code}`);
      } else {
        const cleanedCode = roomCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
        if (cleanedCode.length < 4) {
          setError("Enter a valid room code (e.g. TRP482).");
          setIsSubmitting(false);
          return;
        }
        const { room } = await postSquadActionApi(cleanedCode, {
          action: "join",
          name: cleanName,
          avatar: avatar.emoji,
          vibeTitle: avatar.vibeTitle,
          color: avatar.color,
        });
        sfx.win();
        router.push(`/squad/${room.code}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again!");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-adventure-dots py-8 sm:py-12 px-4">
      <div className="mx-auto max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center mb-5 space-y-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0B1020]/15 bg-white px-3.5 py-1 text-xs font-extrabold text-[#0B1020] shadow-2xs">
            <Lock className="h-3.5 w-3.5 text-[#F24822]" />
            4-Sec Private Squad Room · Zero Login
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1020]">
            {mode === "create" ? "Just drop your name & go!" : "Jump into your squad"}
          </h1>
          <p className="text-sm text-[#525B6D]">
            {mode === "create"
              ? "We auto-pick your avatar & trip title — edit anytime in 1 tap."
              : "Paste the 6-char room code your friend shared."}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.04 }}
          className="rounded-[30px] border-2 border-[#0B1020] bg-white p-5 sm:p-6 shadow-[0_10px_0_rgba(11,16,32,0.12),0_24px_48px_-20px_rgba(11,16,32,0.2)]"
        >
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FAF9F6] p-1.5 mb-5 border border-[#E6E1D6]">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode("create");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                mode === "create"
                  ? "bg-[#0B1020] text-[#C8FF00] shadow-xs"
                  : "text-[#525B6D] hover:text-[#0B1020]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Create Squad</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode("join");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                mode === "join"
                  ? "bg-[#0B1020] text-[#C8FF00] shadow-xs"
                  : "text-[#525B6D] hover:text-[#0B1020]"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Join with Code</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "join" && (
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0B1020] mb-1.5">
                  Room Code
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  placeholder="TRP482"
                  className="w-full rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 py-3 font-mono text-2xl font-extrabold uppercase tracking-[0.25em] text-center text-[#0B1020] placeholder:text-[#B0B7C5] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {/* Primary 1-Field Focus: Nickname + Auto Avatar Pill */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0B1020] mb-1.5">
                Your First Name
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShuffleAvatar}
                  title="Tap to shuffle avatar"
                  style={{ backgroundColor: avatar.color }}
                  className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0B1020] text-2xl cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                >
                  <span>{avatar.emoji}</span>
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B1020] text-[#C8FF00]">
                    <Shuffle className="h-2.5 w-2.5" />
                  </span>
                </button>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={24}
                  autoFocus
                  placeholder="e.g. Rohan, Priya..."
                  className="flex-1 h-13 rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 text-base font-extrabold text-[#0B1020] placeholder:text-[#8A92A3] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* 1-Tap Starting Vibe (Real Before-Game Booking Intent Baseline!) */}
            <div className="rounded-2xl bg-[#FAF9F6] border border-[#E6E1D6] p-3">
              <p className="text-[11px] font-extrabold text-[#525B6D] mb-2">
                Honest vibe right now:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setStartingMood("cold_feet_browsing");
                  }}
                  className={`rounded-xl py-2 px-2.5 text-xs font-extrabold transition-all cursor-pointer border ${
                    startingMood === "cold_feet_browsing"
                      ? "bg-[#0B1020] border-[#0B1020] text-[#C8FF00]"
                      : "bg-white border-[#E6E1D6] text-[#525B6D]"
                  }`}
                >
                  🤔 Still Unsure / Browsing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setStartingMood("ready_to_book");
                  }}
                  className={`rounded-xl py-2 px-2.5 text-xs font-extrabold transition-all cursor-pointer border ${
                    startingMood === "ready_to_book"
                      ? "bg-[#0B1020] border-[#0B1020] text-[#C8FF00]"
                      : "bg-white border-[#E6E1D6] text-[#525B6D]"
                  }`}
                >
                  🔥 Ready to Book
                </button>
              </div>
            </div>

            {/* Optional Trip Name & Avatar Customizer */}
            {mode === "create" && (
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#525B6D]">
                    Trip: <strong className="text-[#0B1020]">{tripName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setShowCustomize((v) => !v);
                    }}
                    className="font-extrabold text-[#F24822] hover:underline cursor-pointer"
                  >
                    {showCustomize ? "Done" : "Edit trip name"}
                  </button>
                </div>

                {showCustomize && (
                  <div className="mt-2.5 space-y-2">
                    <input
                      type="text"
                      value={tripName}
                      onChange={(e) => setTripName(e.target.value)}
                      maxLength={48}
                      placeholder="e.g. Rishikesh Full Send"
                      className="w-full rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-bold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {TRIP_NAME_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            sfx.pop();
                            setTripName(preset);
                          }}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer border ${
                            tripName === preset
                              ? "bg-[#C8FF00] border-[#0B1020] text-[#0B1020]"
                              : "bg-[#FAF9F6] border-[#E6E1D6] text-[#525B6D]"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-5 w-5 text-[#C8FF00]" />
              <span>
                {isSubmitting
                  ? "Opening room..."
                  : mode === "create"
                    ? "Open Room & Play →"
                    : "Join & Play →"}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
