import type { BudgetTierId } from "@/types/squad";

export interface AvatarPreset {
  emoji: string;
  vibeTitle: string;
  color: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { emoji: "🦊", vibeTitle: "Ride-or-Die", color: "#FFE6C7" },
  { emoji: "🪂", vibeTitle: "Full Sender", color: "#DCFCE7" },
  { emoji: "🐢", vibeTitle: "Safe-Mode", color: "#DBEAFE" },
  { emoji: "💸", vibeTitle: "Splitwise CA", color: "#FEF3C7" },
  { emoji: "📸", vibeTitle: "Camera Crew", color: "#FCE7F3" },
  { emoji: "🌊", vibeTitle: "Rapid Hunter", color: "#CFFAFE" },
  { emoji: "🐯", vibeTitle: "Safari Scout", color: "#FEE2E2" },
  { emoji: "🎈", vibeTitle: "Sunrise Chaser", color: "#F3E8FF" },
];

export const TRIP_NAME_PRESETS = [
  "Rishikesh Full Send 🌊",
  "No More 'Kal Dekhte Hain' ⚡",
  "Uttarakhand Weekend Crew 🏔️",
  "Jaipur Sunrise Squad 🎈",
];

export interface AdventurePlayMeta {
  emoji: string;
  vibeTag: string;
  thrillLevel: number; // 1 to 5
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
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Feel the 83m Drop",
    povFeelMessage: "💓 Heartbeat at 140 BPM… Wind rushing past… YOU SURVIVED THE JUMP!",
    safeModeBackupId: "rishikesh-rafting",
  },
  "rishikesh-rafting": {
    emoji: "🚣",
    vibeTag: "Squad Chaos",
    thrillLevel: 3,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "3–4 Hours",
    locationVibe: "Shivpuri, Rishikesh",
    darePrompt: "16km Ganga rapids, cliff splash & Maggi break?",
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Hit the Rapid",
    povFeelMessage: "🌊 Cold Ganga splash straight to the face — whole raft screaming & laughing!",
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
    darePrompt: "Glide over emerald Tehri Lake & rip a Jet Ski?",
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Launch Off Ridge",
    povFeelMessage: "🌬️ Feet off the ground! Emerald Tehri Lake shimmering right below you!",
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
    darePrompt: "Fly across misty pine valleys on the Skywalk?",
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Feel the Zip Rush",
    povFeelMessage: "⚡ Harness locked — zipping 60 km/h above the Mussoorie clouds!",
    safeModeBackupId: "jim-corbett-safari",
  },
  "jim-corbett-safari": {
    emoji: "🐯",
    vibeTag: "Safe-Mode Classic",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "Half Day",
    locationVibe: "Jim Corbett, Uttarakhand",
    darePrompt: "4x4 open Gypsy safari & tiger-spotting with the crew?",
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Enter the Jungle",
    povFeelMessage: "🌿 Morning mist, open Gypsy roof, pugmarks on the trail — pure chill!",
    safeModeBackupId: "rishikesh-rafting",
  },
  "jaipur-hot-air-balloon": {
    emoji: "🎈",
    vibeTag: "Sunrise Bucket List",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "Sunrise · 2 Hrs",
    locationVibe: "Amber & Aravallis, Jaipur",
    darePrompt: "Float gently over Jaipur forts at golden sunrise?",
    lockPriceHint: "10% Lock · Pay rest at venue",
    povActionLabel: "Hold 3s for Sunrise Lift-Off",
    povFeelMessage: "🔥 Burner roars… Amber Fort glowing golden underneath… 10/10 story material!",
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
    label: "Pocket Friendly",
    range: "₹1.5k – ₹3.5k",
    lockTodayHint: "~₹150–₹350 today (10%)",
    emoji: "🎒",
    tagline: "Rafting, Zipline & riverside Maggi vibes",
    rank: 1,
  },
  {
    id: "sweet",
    label: "Balanced Squad",
    range: "₹4k – ₹7k",
    lockTodayHint: "~₹400–₹700 today (10%)",
    emoji: "✨",
    tagline: "83m Bungee, Tehri combo or Corbett Safari",
    rank: 2,
  },
  {
    id: "splurge",
    label: "Weekend Full Send",
    range: "₹8k – ₹12k",
    lockTodayHint: "~₹800–₹1.2k today (10%)",
    emoji: "🚀",
    tagline: "Multi-activity weekend + stay + cafés",
    rank: 3,
  },
  {
    id: "ambani",
    label: "Bucketlistt VIP",
    range: "₹14k+",
    lockTodayHint: "~₹1.4k+ today (10%)",
    emoji: "👑",
    tagline: "Jaipur Hot Air Balloon & zero compromises",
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

export const ROAST_PROMPTS: RoastPrompt[] = [
  {
    id: "ride-or-die",
    question: "Who's jumping off 83m Bungee first with ZERO fear?",
    hinglishSub: "First to pay the 10% slot & hype everyone up",
    roastTitle: "Certified Ride-or-Die",
    roastEmoji: "🔥",
  },
  {
    id: "kal-dekhte-hain",
    question: "Who will say 'Kal dekhte hain' & try to bail last minute?",
    hinglishSub: "“Bro ghar pe shaadi aa gayi” energy 💀",
    roastTitle: "'Kal Dekhte Hain' Champion",
    roastEmoji: "💨",
  },
  {
    id: "camera-crew",
    question: "Who'll volunteer to hold everyone's phones instead of jumping?",
    hinglishSub: "“Main tumhara cinematic Reel banaunga bro!”",
    roastTitle: "Camera Crew Only",
    roastEmoji: "📸",
  },
  {
    id: "splitwise-ca",
    question: "Who will split every ₹20 riverside Maggi on Splitwise?",
    hinglishSub: "Official Excel sheet & 10% deposit tracker",
    roastTitle: "Official Splitwise CA",
    roastEmoji: "🧮",
  },
  {
    id: "edge-screamer",
    question: "Who's screaming loudest on the Mussoorie Skywalk?",
    hinglishSub: "Full Bollywood slow-mo audio guaranteed",
    roastTitle: "Edge-of-Platform Screamer",
    roastEmoji: "😱",
  },
];

export interface WeekendOption {
  id: string;
  label: string;
  sublabel: string;
  tag?: string;
}

export const WEEKEND_OPTIONS: WeekendOption[] = [
  { id: "wk-1", label: "This Weekend", sublabel: "Sat–Sun · Spontaneous!", tag: "⚡ ASAP" },
  { id: "wk-2", label: "Next Weekend", sublabel: "7 days to hype up", tag: "🔥 Popular" },
  { id: "wk-3", label: "In 2 Weeks", sublabel: "Easy leaves & bookings" },
  { id: "wk-4", label: "Month-End", sublabel: "Salary-credited energy 💸", tag: "💸 Payday" },
  { id: "wk-5", label: "Long Weekend", sublabel: "3-day full escape" },
  { id: "wk-6", label: "Flexible Anytime", sublabel: "Lock 10% & let's roll!" },
];

export const QUICK_REACTIONS = [
  { emoji: "🔥", message: "Full Send!" },
  { emoji: "💀", message: "No 'Kal dekhte hain'!" },
  { emoji: "👋", message: "Poke! Vote fast!" },
  { emoji: "💸", message: "Only 10% to lock!" },
  { emoji: "🐯", message: "Safe-Mode Safari?" },
  { emoji: "😂", message: "Camera Crew spotted!" },
];

export const CONFESSION_PRESETS = [
  { text: "Heights freak me out a bit — Safe-Mode please 🫣", reason: "Fear" as const },
  { text: "Budget is tight this month, 10% lock helps! 💸", reason: "Budget" as const },
  { text: "Need 2 weeks notice to get leave approved 📅", reason: "Dates" as const },
  { text: "Not a strong swimmer, prefer easy rapids or dry thrills 🛟", reason: "Fear" as const },
];

export const DEMO_SQUAD_BOTS = [
  { name: "Aarav", avatar: "🪂", vibeTitle: "Full Sender", color: "#DCFCE7" },
  { name: "Meera", avatar: "🦊", vibeTitle: "Ride-or-Die", color: "#FFE6C7" },
  { name: "Kabir", avatar: "📸", vibeTitle: "Camera Crew", color: "#FCE7F3" },
];
