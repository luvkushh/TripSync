"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, RotateCcw, Users, Volume2, VolumeX } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { isSoundEnabled, setSoundEnabled, sfx } from "@/lib/sound/sfx";

interface AppHeaderProps {
  showRestart?: boolean;
  showSquadCta?: boolean;
  stepIndicator?: string;
  dark?: boolean;
}

export function AppHeader({
  showRestart = false,
  showSquadCta = true,
  stepIndicator,
  dark = false,
}: AppHeaderProps) {
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) sfx.pop();
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
        dark
          ? "border-white/10 bg-[#070B14]/75 text-white"
          : "border-[#E6E1D6]/90 bg-[#FAF9F6]/90 text-[#0B1020]"
      }`}
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] rounded-xl min-w-0 shrink"
          aria-label="TripSync home"
        >
          <BrandMark inverted={dark} />
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {stepIndicator && (
            <span
              className={`hidden lg:inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                dark
                  ? "bg-white/5 border-white/15 text-white/80"
                  : "bg-white border-[#E6E1D6] text-[#525B6D]"
              }`}
            >
              {stepIndicator}
            </span>
          )}

          <Link
            href="/community"
            onClick={() => sfx.pop()}
            aria-label="Community Thrill Wall"
            className={`inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-extrabold transition-colors ${
              dark
                ? "border-white/15 bg-white/[0.08] text-white hover:bg-white/15 hover:border-white/30"
                : "border-[#E6E1D6] bg-white text-[#0B1020] hover:border-[#0B1020]"
            }`}
          >
            <Camera className={`h-3.5 w-3.5 ${dark ? "text-[#C8FF00]" : "text-[#F24822]"}`} />
            <span className="hidden sm:inline">Thrill Wall</span>
          </Link>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? "Mute playful sounds" : "Enable playful sounds"}
            title={soundOn ? "Sound ON" : "Sound OFF"}
            className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              dark
                ? "border-white/15 bg-white/[0.08] text-white hover:bg-white/15"
                : "border-[#E6E1D6] bg-white text-[#0B1020] hover:border-[#0B1020]/30"
            }`}
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className={`h-4 w-4 ${dark ? "text-white/50" : "text-[#525B6D]"}`} />
            )}
          </button>

          {showRestart && (
            <Link
              href="/experience"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                dark
                  ? "text-white/75 hover:bg-white/10 hover:text-white"
                  : "text-[#525B6D] hover:bg-[#F0EDE5] hover:text-[#0B1020]"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Start over</span>
            </Link>
          )}

          {showSquadCta && (
            <Link
              href="/squad"
              onClick={() => sfx.pop()}
              className="btn-tactile-coral inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-xl bg-[#F24822] px-2.5 sm:px-4 text-[11px] sm:text-xs font-extrabold text-white whitespace-nowrap hover:bg-[#DC3B17]"
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>Squad Room</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
