import type { BudgetTierId } from "@/types/squad";

export interface AvatarPreset {
  emoji: string;
  vibeTitle: string;
  color: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { emoji: "🦊", vibeTitle: "Always Ready", color: "#FFE6C7" },
  { emoji: "🪂", vibeTitle: "Thrill Lover", color: "#DCFCE7" },
  { emoji: "🐢", vibeTitle: "Chill Explorer", color: "#DBEAFE" },
  { emoji: "💸", vibeTitle: "Budget Planner", color: "#FEF3C7" },
  { emoji: "📸", vibeTitle: "Photo Lover", color: "#FCE7F3" },
  { emoji: "🌊", vibeTitle: "Water Lover", color: "#CFFAFE" },
  { emoji: "🐯", vibeTitle: "Nature Lover", color: "#FEE2E2" },
  { emoji: "🎈", vibeTitle: "Sunrise Fan", color: "#F3E8FF" },
];

export const TRIP_NAME_PRESETS = [
  "Rishikesh Weekend Trip 🌊",
  "No More 'Kal Dekhte Hain' ⚡",
  "Uttarakhand Friends Trip 🏔️",
  "Jaipur Sunrise Trip 🎈",
];

export interface AdventurePlayMeta {
  emoji: string;
  vibeTag: string;
  thrillLevel: number;
  isHighThrill: boolean;
  isSafeMode: boolean;
  durationHint: string;
  locationVibe: string;
  darePrompt: string;
  lockPriceHint: string;
  povActionLabel: string;
  povFeelMessage: string;
  safeModeBackupId: string;
}

export const ADVENTURE_PLAY_META: Record<string, AdventurePlayMeta> = {
  "rishikesh-bungee": {
    emoji: "⚡",
    vibeTag: "83m Freefall",
    thrillLevel: 5,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "Half Day",
    locationVibe: "Mohanchatti, Rishikesh",
    darePrompt: "Step onto the 83m edge & jump on 3… 2… 1?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "💓 Heart racing... wind rushing past... you made the 83m jump!",
    safeModeBackupId: "rishikesh-rafting",
  },
  "rishikesh-rafting": {
    emoji: "🚣",
    vibeTag: "River Fun",
    thrillLevel: 3,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "3–4 Hours",
    locationVibe: "Shivpuri, Rishikesh",
    darePrompt: "16km Ganga rapids, cliff jump & riverside Maggi?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "🌊 Big Ganga splash right on the boat — whole group cheering!",
    safeModeBackupId: "jim-corbett-safari",
  },
  "tehri-paragliding-jetski": {
    emoji: "🪁",
    vibeTag: "Air + Water Combo",
    thrillLevel: 4,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "Weekend Trip",
    locationVibe: "Tehri Lake, Uttarakhand",
    darePrompt: "Fly over Tehri Lake & ride a Jet Ski?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "🌬️ Flying high above Tehri Lake — amazing view!",
    safeModeBackupId: "jaipur-hot-air-balloon",
  },
  "mussoorie-zipline-skywalk": {
    emoji: "🏔️",
    vibeTag: "Valley Thrill",
    thrillLevel: 4,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "2–3 Hours",
    locationVibe: "Mussoorie Hills",
    darePrompt: "Zip across pine valleys and walk the Skywalk?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "⚡ Harness locked — gliding above the Mussoorie hills!",
    safeModeBackupId: "jim-corbett-safari",
  },
  "jim-corbett-safari": {
    emoji: "🐯",
    vibeTag: "Wildlife Safari",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "Half Day",
    locationVibe: "Jim Corbett, Uttarakhand",
    darePrompt: "Open 4x4 Gypsy safari & tiger spotting with friends?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "🌿 Morning mist, open Gypsy roof, and fresh forest trails.",
    safeModeBackupId: "rishikesh-rafting",
  },
  "jaipur-hot-air-balloon": {
    emoji: "🎈",
    vibeTag: "Sunrise View",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "Sunrise · 2 Hrs",
    locationVibe: "Amber & Aravallis, Jaipur",
    darePrompt: "Float above Jaipur forts at sunrise?",
    lockPriceHint: "Book with 10% today · Pay rest at venue",
    povActionLabel: "Hold to preview (optional)",
    povFeelMessage: "🌅 Rising gently above Amber Fort at golden sunrise!",
    safeModeBackupId: "jim-corbett-safari",
  },
};

export interface BudgetTier {
  id: BudgetTierId;
  label: string;
  range: string;
  lockTodayHint: string;
  emoji: string;
  tagline: string;
  rank: number;
}

export const BUDGET_TIERS: BudgetTier[] = [
  {
    id: "chill",
    label: "Budget Friendly",
    range: "₹1.5k – ₹3.5k",
    lockTodayHint: "~₹150–₹350 today (10%)",
    emoji: "🎒",
    tagline: "Rafting, Zipline & riverside Maggi",
    rank: 1,
  },
  {
    id: "sweet",
    label: "Medium Budget",
    range: "₹4k – ₹7k",
    lockTodayHint: "~₹400–₹700 today (10%)",
    emoji: "✨",
    tagline: "83m Bungee, Tehri combo or Corbett Safari",
    rank: 2,
  },
  {
    id: "splurge",
    label: "Full Weekend",
    range: "₹8k – ₹12k",
    lockTodayHint: "~₹800–₹1.2k today (10%)",
    emoji: "🚀",
    tagline: "Multiple activities + stay + cafes",
    rank: 3,
  },
  {
    id: "ambani",
    label: "Premium Trip",
    range: "₹14k+",
    lockTodayHint: "~₹1.4k+ today (10%)",
    emoji: "👑",
    tagline: "Jaipur Hot Air Balloon & top experiences",
    rank: 4,
  },
];

export interface RoastPrompt {
  id: string;
  question: string;
  hinglishSub: string;
  roastTitle: string;
  roastEmoji: string;
}

/** 3 quick Fun Title voting rounds */
export const ROAST_PROMPTS: RoastPrompt[] = [
  {
    id: "ride-or-die",
    question: "Who will jump off 83m Bungee first without fear?",
    hinglishSub: "First to say yes and get everyone excited",
    roastTitle: "Always Ready",
    roastEmoji: "🔥",
  },
  {
    id: "kal-dekhte-hain",
    question: "Who will say 'kal dekhte hain' and cancel last minute?",
    hinglishSub: "Always has a last-minute excuse",
    roastTitle: "'Kal Dekhte Hain' Champ",
    roastEmoji: "💨",
  },
  {
    id: "camera-crew",
    question: "Who will only hold phones and take photos?",
    hinglishSub: "Will come on the trip but skip the jump",
    roastTitle: "Camera Crew",
    roastEmoji: "📸",
  },
];

export interface WeekendOption {
  id: string;
  label: string;
  sublabel: string;
  tag?: string;
}

export const WEEKEND_OPTIONS: WeekendOption[] = [
  { id: "wk-1", label: "This Weekend", sublabel: "Sat–Sun · Quick plan", tag: "⚡ Soon" },
  { id: "wk-2", label: "Next Weekend", sublabel: "7 days to plan", tag: "🔥 Popular" },
  { id: "wk-3", label: "In 2 Weeks", sublabel: "Easy to get leave" },
  { id: "wk-4", label: "Month-End", sublabel: "Right after payday", tag: "💸 Payday" },
  { id: "wk-5", label: "Long Weekend", sublabel: "3-day trip" },
  { id: "wk-6", label: "Any Weekend", sublabel: "I'm free anytime" },
];

export const QUICK_REACTIONS = [
  { emoji: "🔥", message: "Let's go!" },
  { emoji: "💀", message: "No 'kal dekhte hain'!" },
  { emoji: "👋", message: "Hey, vote fast!" },
  { emoji: "💸", message: "Only 10% today!" },
  { emoji: "🐯", message: "Try Jungle Safari?" },
  { emoji: "😂", message: "Camera Crew spotted!" },
];

export const CONFESSION_PRESETS = [
  { text: "Heights scare me — let's pick a beginner-friendly trip", reason: "Fear" as const },
  { text: "Budget is tight this month — paying 10% today helps", reason: "Budget" as const },
  { text: "I need 2 weeks notice to get leave", reason: "Dates" as const },
  { text: "Not a strong swimmer — prefer easy water or land trips", reason: "Fear" as const },
];

export const TRIP_BINGO_PROMPTS = [
  "🍜 Riverside Maggi with friends",
  "😱 Scream face during the jump or rapids",
  "📸 Proof that Camera Crew actually tried it",
  "🌅 Golden hour group selfie",
];

export const DEMO_SQUAD_BOTS = [
  { name: "Aarav", avatar: "🪂", vibeTitle: "Thrill Lover", color: "#DCFCE7" },
  { name: "Meera", avatar: "🦊", vibeTitle: "Always Ready", color: "#FFE6C7" },
  { name: "Kabir", avatar: "📸", vibeTitle: "Camera Crew", color: "#FCE7F3" },
];
