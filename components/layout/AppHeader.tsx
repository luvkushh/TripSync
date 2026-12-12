"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, KeyRound, Users, Volume2, VolumeX, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { isSoundEnabled, setSoundEnabled, sfx } from "@/lib/sound/sfx";

interface AppHeaderProps {
  showSquadCta?: boolean;
  stepIndicator?: string;
  dark?: boolean;
}

export function AppHeader({
  showSquadCta = true,
  stepIndicator,
  dark = false,
}: AppHeaderProps) {
  const router = useRouter();
  const [soundOn, setSoundOn] = useState(true);
  const [joinOpen, setJoinOpen] = useState(false);
  const [roomCode, setRoomCode] = useState("");

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) sfx.pop();
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    if (cleaned.length < 4) return;
    sfx.pop();
    setJoinOpen(false);
    setRoomCode("");
    router.push(`/squad/${cleaned}`);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
          dark
            ? "border-white/10 bg-[#070B14]/85 text-white"
            : "border-[#E5E1D8]/90 bg-[#F8F7F4]/88 text-[#0F172A]"
        }`}
      >
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] rounded-xl shrink-0"
              aria-label="TripSync home"
            >
              <BrandMark inverted={dark} />
            </Link>

            {/* Primary Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-1"
            >
              {[
                { href: "/#adventures", label: "Explore Adventures" },
                { href: "/#how-it-works", label: "Squad Room" },
                { href: "/#why-cold-feet", label: "Why Plans Stall" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    dark
                      ? "text-white/70 hover:text-white hover:bg-white/[0.06]"
                      : "text-[#525B6D] hover:text-[#0F172A] hover:bg-[#EFECE6]/70"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {stepIndicator && (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                  dark
                    ? "border-white/15 bg-white/5 text-[#C8FF00]"
                    : "border-[#E5E1D8] bg-white text-[#525B6D]"
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                {stepIndicator}
              </span>
            )}

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? "Mute sounds" : "Enable sounds"}
              title={soundOn ? "Sound ON" : "Sound OFF"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                dark
                  ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                  : "border-[#E5E1D8] bg-white text-[#0F172A] hover:border-[#0F172A]/25"
              }`}
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 opacity-55" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setJoinOpen(true);
              }}
              className={`hidden sm:inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                dark
                  ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
                  : "border-[#E5E1D8] bg-white text-[#0F172A] hover:border-[#0F172A]/30"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Join Code</span>
            </button>

            {showSquadCta && (
              <Link
                href="/squad"
                onClick={() => sfx.pop()}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold transition-all ${
                  dark
                    ? "bg-[#C8FF00] text-[#070B14] hover:bg-[#B5E800] btn-tactile-lime"
                    : "bg-[#0B1221] text-white hover:bg-[#162244] btn-tactile-navy"
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Start Squad Room</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Quick Join Room Code Modal */}
      {joinOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/70 backdrop-blur-sm p-4"
          onClick={() => setJoinOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#E5E1D8] bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#525B6D]">
                  Private Squad Room
                </p>
                <h2 className="font-display text-xl font-extrabold text-[#0F172A] mt-1">
                  Enter your room code
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setJoinOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#525B6D] hover:bg-[#F0EDE5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-3">
              <input
                type="text"
                autoFocus
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={8}
                placeholder="e.g. TRP482"
                className="w-full rounded-2xl border border-[#E5E1D8] bg-[#F8F7F4] px-4 py-3.5 text-center font-mono text-2xl font-bold uppercase tracking-[0.25em] text-[#0F172A] placeholder:text-[#9CA3AF] focus:border-[#0B1221] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={roomCode.trim().length < 4}
                className="btn-tactile-navy w-full inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0B1221] text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
              >
                <span>Jump Into Room</span>
                <ArrowRight className="h-4 w-4 text-[#C8FF00]" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
