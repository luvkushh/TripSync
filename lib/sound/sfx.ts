"use client";

const SOUND_PREF_KEY = "tripsync_sound_enabled";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const saved = window.localStorage.getItem(SOUND_PREF_KEY);
  return saved === null ? true : saved === "true";
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  endFreq?: number,
  delay = 0
) {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

export const sfx = {
  pop() {
    playTone(520, 0.09, "sine", 0.07, 740);
  },
  swipeRight() {
    playTone(420, 0.12, "triangle", 0.08, 780);
    playTone(780, 0.12, "sine", 0.06, 980, 0.06);
  },
  swipeLeft() {
    playTone(320, 0.14, "sine", 0.07, 170);
  },
  dream() {
    playTone(523, 0.12, "triangle", 0.08, 659);
    playTone(659, 0.12, "triangle", 0.08, 784, 0.08);
    playTone(1046, 0.22, "sine", 0.09, 1174, 0.16);
  },
  flip() {
    playTone(340, 0.08, "triangle", 0.06, 560);
    playTone(560, 0.1, "sine", 0.07, 680, 0.05);
  },
  tick() {
    playTone(900, 0.035, "square", 0.03, 600);
  },
  poke() {
    playTone(600, 0.07, "sine", 0.07, 920);
    playTone(880, 0.09, "sine", 0.06, 1120, 0.07);
  },
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, "triangle", 0.08, n * 1.02, idx * 0.09);
    });
  },
};
