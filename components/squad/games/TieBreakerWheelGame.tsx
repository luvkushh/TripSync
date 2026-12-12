"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Dices, Sparkles } from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import type { ComputedSquadSummary, SquadGameId, SquadMember, SquadRoom } from "@/types/squad";

interface TieBreakerWheelGameProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onSpin: (experienceIds: string[]) => Promise<void>;
  onNextGame: (game: SquadGameId) => void;
  onCelebrate: () => void;
}

const SLICE_COLORS = [
  "#C8FF00",
  "#0B1020",
  "#F24822",
  "#FACC15",
  "#38BDF8",
  "#A855F7",
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function shortWheelLabel(id: string): string {
  switch (id) {
    case "rishikesh-bungee":
      return "Bungee";
    case "rishikesh-rafting":
      return "Rafting";
    case "tehri-paragliding-jetski":
      return "Tehri";
    case "mussoorie-zipline-skywalk":
      return "Zipline";
    case "jim-corbett-safari":
      return "Safari";
    case "jaipur-hot-air-balloon":
      return "Balloon";
    default:
      return "Trip";
  }
}

export function TieBreakerWheelGame({
  room,
  currentMember,
  summary,
  onSpin,
  onNextGame,
  onCelebrate,
}: TieBreakerWheelGameProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [poolMode, setPoolMode] = useState<"all" | "top3">("all");
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePool =
    poolMode === "top3"
      ? summary.topAdventures.slice(0, 3).map((a) => ({
          id: a.experienceId,
          name: a.name,
          emoji: a.emoji,
        }))
      : SAMPLE_EXPERIENCES.map((e) => ({
          id: e.id,
          name: e.name,
          emoji: ADVENTURE_PLAY_META[e.id]?.emoji ?? "🏔️",
        }));

  const sliceAngle = 360 / activePool.length;
  const rotation = room.lastSpin?.rotationDeg ?? 0;

  useEffect(() => {
    return () => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    };
  }, []);

  const handleSpinClick = async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    sfx.pop();

    let ticks = 0;
    tickIntervalRef.current = setInterval(() => {
      ticks += 1;
      if (ticks <= 16) sfx.tick();
    }, 140);

    await onSpin(activePool.map((p) => p.id));

    setTimeout(() => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      setIsSpinning(false);
      void trackEvent("game_completed", {
        properties: { game: "tie_breaker_wheel", room_code: room.code },
      });
      sfx.win();
      onCelebrate();
    }, 3100);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-7 min-w-0 flex flex-col items-center justify-center rounded-[30px] border-2 border-[#0B1020] bg-[#0B1020] p-4 sm:p-8 text-white shadow-[0_10px_0_rgba(11,16,32,0.14)]">
        <div className="flex flex-wrap items-center justify-between w-full gap-2 mb-6">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
              GAME 04 · BUCKETLISTT TIE-BREAKER
            </span>
            <h2 className="font-display text-2xl font-extrabold">
              Can&apos;t decide? Spin the wheel!
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-white/10 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setPoolMode("all");
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                poolMode === "all" ? "bg-[#C8FF00] text-[#0B1020]" : "text-white/75"
              }`}
            >
              All 6 India
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setPoolMode("top3");
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                poolMode === "top3" ? "bg-[#C8FF00] text-[#0B1020]" : "text-white/75"
              }`}
            >
              Top 3 Matches
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center my-2">
          <div
            aria-hidden
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 h-0 w-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-[#C8FF00] drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
          />

          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 3.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-[235px] w-[235px] sm:h-[310px] sm:w-[310px] rounded-full border-4 border-white/25 shadow-[0_0_50px_rgba(200,255,0,0.2)]"
          >
            <svg viewBox="0 0 300 300" className="h-full w-full">
              {activePool.map((item, idx) => {
                const start = idx * sliceAngle;
                const end = start + sliceAngle;
                const mid = start + sliceAngle / 2;
                const fill = SLICE_COLORS[idx % SLICE_COLORS.length];
                const isDark = fill === "#0B1020" || fill === "#F24822" || fill === "#A855F7";
                const labelPos = polarToCartesian(150, 150, 96, mid);

                return (
                  <g key={item.id}>
                    <path
                      d={describeSlice(150, 150, 148, start, end)}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <g transform={`translate(${labelPos.x}, ${labelPos.y}) rotate(${mid})`}>
                      <text x="0" y="-6" textAnchor="middle" fontSize="22" className="select-none">
                        {item.emoji}
                      </text>
                      <text
                        x="0"
                        y="14"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="800"
                        fill={isDark ? "#FFFFFF" : "#0B1020"}
                        className="select-none"
                      >
                        {shortWheelLabel(item.id)}
                      </text>
                    </g>
                  </g>
                );
              })}
              <circle cx="150" cy="150" r="24" fill="#0B1020" stroke="#C8FF00" strokeWidth="4" />
              <text x="150" y="156" textAnchor="middle" fontSize="16">
                ⚡
              </text>
            </svg>
          </motion.div>
        </div>

        <button
          type="button"
          disabled={isSpinning}
          onClick={() => void handleSpinClick()}
          className="btn-tactile-lime mt-6 inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#C8FF00] px-8 text-base font-extrabold text-[#0B1020] disabled:opacity-60 cursor-pointer"
        >
          <Dices className={`h-5 w-5 ${isSpinning ? "animate-spin" : ""}`} />
          <span>{isSpinning ? "Spinning..." : `Spin as ${currentMember.name}!`}</span>
        </button>
      </div>

      <div className="lg:col-span-5 min-w-0 rounded-[28px] border-2 border-[#E6E1D6] bg-white p-5 sm:p-6 space-y-5">
        <div>
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#525B6D]">
            WHEEL VERDICT
          </span>
          <h3 className="font-display text-2xl font-extrabold text-[#0B1020] mt-1">
            {room.lastSpin && !isSpinning ? (
              <>
                {ADVENTURE_PLAY_META[room.lastSpin.experienceId]?.emoji ?? "🎉"}{" "}
                {room.lastSpin.experienceName}
              </>
            ) : (
              "Spin to settle the debate!"
            )}
          </h3>
          <p className="text-sm text-[#525B6D] mt-1.5 leading-relaxed">
            {room.lastSpin && !isSpinning
              ? `Spun by ${room.lastSpin.spunBy}! Locked as the headline adventure on your Bucketlistt Boarding Pass.`
              : "Tied between Rishikesh Bungee, Rafting, or Tehri Lake? One spin locks the vibe for the whole squad."}
          </p>
        </div>

        {room.lastSpin && !isSpinning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl bg-[#C8FF00]/30 border-2 border-[#0B1020] p-4 flex items-center gap-3"
          >
            <Sparkles className="h-5 w-5 text-[#0B1020] shrink-0" />
            <p className="text-xs font-extrabold text-[#0B1020]">
              Official Squad Rule: Once the wheel stops, nobody says &ldquo;kal dekhte hain&rdquo; 💀
            </p>
          </motion.div>
        )}

        <button
          type="button"
          onClick={() => {
            sfx.pop();
            onNextGame("pass");
          }}
          className="btn-tactile-coral w-full inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-5 text-sm font-extrabold text-white cursor-pointer"
        >
          <span>Get Squad Boarding Pass 🎫</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
