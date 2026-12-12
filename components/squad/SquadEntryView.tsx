"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, Lock, Sparkles, Users } from "lucide-react";
import { AVATAR_PRESETS, TRIP_NAME_PRESETS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { createSquadRoomApi, postSquadActionApi } from "@/lib/squad/client";
import { sfx } from "@/lib/sound/sfx";

export function SquadEntryView({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join">(initialCode ? "join" : "create");

  const [tripName, setTripName] = useState(TRIP_NAME_PRESETS[0]);
  const [roomCode, setRoomCode] = useState(initialCode.toUpperCase());
  const [nickname, setNickname] = useState("");
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const avatar = AVATAR_PRESETS[selectedAvatarIdx];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = nickname.trim();
    if (!cleanName) {
      setError("Pick a fun nickname so your friends recognize you!");
      return;
    }

    setIsSubmitting(true);
    try {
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
          properties: { room_code: room.code, trip_name: cleanTrip },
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
      <div className="mx-auto max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center mb-6 space-y-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0B1020]/15 bg-white px-3.5 py-1 text-xs font-extrabold text-[#0B1020] shadow-2xs">
            <Lock className="h-3.5 w-3.5 text-[#F24822]" />
            5-Sec Private Squad Room · Zero Login
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1020]">
            {mode === "create" ? "Open your Bucketlistt squad room" : "Jump into your squad room"}
          </h1>
          <p className="text-sm text-[#525B6D]">
            {mode === "create"
              ? "Get a private room code + WhatsApp invite link instantly."
              : "Drop the 6-char room code your friend sent and pick your avatar."}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-[30px] border-2 border-[#0B1020] bg-white p-5 sm:p-7 shadow-[0_10px_0_rgba(11,16,32,0.12),0_24px_48px_-20px_rgba(11,16,32,0.2)]"
        >
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF9F6] p-1.5 mb-6 border border-[#E6E1D6]">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode("create");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mode === "create"
                  ? "bg-[#0B1020] text-[#C8FF00] shadow-sm"
                  : "text-[#525B6D] hover:text-[#0B1020]"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Create Squad</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode("join");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mode === "join"
                  ? "bg-[#0B1020] text-[#C8FF00] shadow-sm"
                  : "text-[#525B6D] hover:text-[#0B1020]"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              <span>Join with Code</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "create" ? (
              <div className="space-y-2.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1020]">
                  1. Name Your Squad Trip
                </label>
                <input
                  type="text"
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  maxLength={48}
                  placeholder="e.g. Rishikesh Full Send"
                  className="w-full rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 py-3.5 text-base font-bold text-[#0B1020] placeholder:text-[#8A92A3] focus:border-[#0B1020] focus:bg-white focus:outline-none transition-colors"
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
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer border ${
                        tripName === preset
                          ? "bg-[#C8FF00] border-[#0B1020] text-[#0B1020]"
                          : "bg-[#FAF9F6] border-[#E6E1D6] text-[#525B6D] hover:border-[#0B1020]/40"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1020]">
                  1. Enter Private Room Code
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  placeholder="TRP482"
                  className="w-full rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 py-3.5 font-mono text-2xl font-extrabold uppercase tracking-[0.25em] text-center text-[#0B1020] placeholder:text-[#B0B7C5] focus:border-[#0B1020] focus:bg-white focus:outline-none transition-colors"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1020]">
                2. Your Nickname
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={24}
                placeholder="e.g. Rohan, Priya, Captain..."
                className="w-full rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 py-3.5 text-base font-bold text-[#0B1020] placeholder:text-[#8A92A3] focus:border-[#0B1020] focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#0B1020]">
                  3. Pick Your Squad Avatar
                </label>
                <span className="rounded-full bg-[#F0EDE5] px-2.5 py-0.5 text-xs font-extrabold text-[#0B1020]">
                  {avatar.emoji} {avatar.vibeTitle}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {AVATAR_PRESETS.map((item, idx) => {
                  const selected = idx === selectedAvatarIdx;
                  return (
                    <button
                      key={item.vibeTitle}
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        setSelectedAvatarIdx(idx);
                      }}
                      style={{ backgroundColor: selected ? item.color : undefined }}
                      className={`flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 px-1 transition-all cursor-pointer ${
                        selected
                          ? "border-[#0B1020] scale-[1.03] shadow-[0_3px_0_#0B1020]"
                          : "border-[#E6E1D6] bg-[#FAF9F6] hover:border-[#0B1020]/40"
                      }`}
                    >
                      <span className="text-2xl leading-none">{item.emoji}</span>
                      <span className="mt-1.5 text-[10px] font-bold text-[#0B1020] truncate max-w-full">
                        {item.vibeTitle.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-tactile-coral w-full inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#F24822] px-6 text-base font-extrabold text-white disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-5 w-5 text-[#C8FF00]" />
              <span>
                {isSubmitting
                  ? "Opening room..."
                  : mode === "create"
                    ? "Start 5-Sec Squad Room"
                    : "Enter Squad Room"}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
