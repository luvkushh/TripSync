"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RotateCcw, Users, Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, setSoundEnabled, sfx } from "@/lib/sound/sfx";

interface AppHeaderProps {
  showRestart?: boolean;
  showSquadCta?: boolean;
  stepIndicator?: string;
}

export function AppHeader({
  showRestart = false,
  showSquadCta = true,
  stepIndicator,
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
    <header className="sticky top-0 z-40 w-full border-b border-[#E6E1D6]/90 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1020] rounded-xl min-w-0"
          aria-label="ColdFeet by TripSync home"
        >
          <Image
            src="/images/logo-icon-navy.png"
            alt="TripSync logo"
            width={40}
            height={40}
            priority
            className="h-9 w-9 shrink-0 rounded-xl object-contain select-none"
          />
          <div className="leading-tight min-w-0">
            <span className="block font-display text-lg font-extrabold tracking-tight text-[#0B1020]">
              ColdFeet
            </span>
            <span className="block text-[10px] sm:text-[11px] font-semibold text-[#525B6D] truncate">
              by TripSync · Built for Bucketlistt
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {stepIndicator && (
            <span className="hidden md:inline-flex items-center rounded-full bg-white border border-[#E6E1D6] px-3 py-1 font-mono text-xs font-semibold text-[#525B6D]">
              {stepIndicator}
            </span>
          )}

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? "Mute playful sounds" : "Enable playful sounds"}
            title={soundOn ? "Sound ON" : "Sound OFF"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E1D6] bg-white text-[#0B1020] hover:border-[#0B1020]/30 transition-colors cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#525B6D]" />
            )}
          </button>

          {showRestart && (
            <Link
              href="/experience"
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#525B6D] hover:bg-[#F0EDE5] hover:text-[#0B1020] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Start over</span>
            </Link>
          )}

          {showSquadCta && (
            <Link
              href="/squad"
              onClick={() => sfx.pop()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F24822] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#DC3B17] transition-all shadow-[0_2px_0_#B52A0B] active:translate-y-[1px]"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Squad Room</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
