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
  { emoji: "💸", vibeTitle: "Budget Hawk", color: "#FEF3C7" },
  { emoji: "📸", vibeTitle: "Camera Crew", color: "#FCE7F3" },
  { emoji: "🌊", vibeTitle: "Rapid Hunter", color: "#CFFAFE" },
  { emoji: "🐯", vibeTitle: "Safari Scout", color: "#FEE2E2" },
  { emoji: "🎈", vibeTitle: "Sunrise Chaser", color: "#F3E8FF" },
];

export const TRIP_NAME_PRESETS = [
  "Rishikesh Full Send",
  "No More Kal Dekhte Hain",
  "Uttarakhand Adrenaline Crew",
  "Jaipur Sunrise Squad",
];

export interface AdventurePlayMeta {
  emoji: string;
  vibeTag: string;
  region: string;
  coordinates: string;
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
  typicalColdFeet: string[];
  officialChecks: string[];
}

export const ADVENTURE_PLAY_META: Record<string, AdventurePlayMeta> = {
  "rishikesh-bungee": {
    emoji: "⚡",
    vibeTag: "83m Freefall",
    region: "Uttarakhand",
    coordinates: "30.1033° N, 78.2948° E",
    thrillLevel: 5,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "Half-Day Slot",
    locationVibe: "Mohanchatti, Rishikesh",
    darePrompt: "Step onto the 83m Himalayan cantilever platform and leap on 3… 2… 1?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Feel the 83m Edge",
    povFeelMessage: "Heartbeat at 140 BPM… Himalayan gorge below… wind rushing past!",
    safeModeBackupId: "rishikesh-rafting",
    typicalColdFeet: [
      "Fear of stepping off an 83m edge in front of friends",
      "Unsure about published weight, age, or medical prerequisites",
      "Paying full amount before everyone commits to a weekend",
    ],
    officialChecks: [
      "Verify official weight, minimum age, and health rules on Bucketlistt",
      "Check slot reporting time and whether video add-ons are separate",
      "Review operator cancellation & weather rescheduling terms",
    ],
  },
  "rishikesh-rafting": {
    emoji: "🚣",
    vibeTag: "Squad Chaos",
    region: "Uttarakhand",
    coordinates: "30.1361° N, 78.3895° E",
    thrillLevel: 3,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "3–4 Hr River Run",
    locationVibe: "Shivpuri to NIM Beach, Rishikesh",
    darePrompt: "Paddle 16km of Grade II–III Ganga rapids with the whole crew?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Hit Roller Coaster Rapid",
    povFeelMessage: "Glacial Ganga splash straight over the bow — whole raft shouting in sync!",
    safeModeBackupId: "jim-corbett-safari",
    typicalColdFeet: [
      "One or two friends in the group are not confident swimmers",
      "Unsure which river stretch (9km vs 16km) fits beginners best",
      "Seasonal monsoon closure windows & morning batch timings",
    ],
    officialChecks: [
      "Confirm non-swimmer guidelines and buoyancy gear policy on Bucketlistt",
      "Check exact start point (Shivpuri) and wet-gear / locker availability",
      "Verify open operating months and official age eligibility",
    ],
  },
  "tehri-paragliding-jetski": {
    emoji: "🪁",
    vibeTag: "Air + Water Combo",
    region: "Uttarakhand",
    coordinates: "30.3782° N, 78.4803° E",
    thrillLevel: 4,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "Half-Day Combo",
    locationVibe: "Tehri Lake, Uttarakhand",
    darePrompt: "Launch tandem above emerald Tehri Lake, then rip across the water on a Jet Ski?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Launch Above Tehri",
    povFeelMessage: "Feet lift off the hillside — emerald reservoir stretching for kilometers below!",
    safeModeBackupId: "jaipur-hot-air-balloon",
    typicalColdFeet: [
      "Nervous about takeoff run & wind stability during tandem flight",
      "Not everyone wants both air & water activities in one day",
      "Wind-dependent slot delays if arriving late in the afternoon",
    ],
    officialChecks: [
      "Review tandem pilot certification and weight limits on Bucketlistt",
      "Check weather/wind contingency rules for paragliding slots",
      "Confirm life-jacket & water-sport briefing inclusions",
    ],
  },
  "mussoorie-zipline-skywalk": {
    emoji: "🏔️",
    vibeTag: "Valley Thrill",
    region: "Uttarakhand",
    coordinates: "30.4598° N, 78.0644° E",
    thrillLevel: 4,
    isHighThrill: true,
    isSafeMode: false,
    durationHint: "2–3 Hr Session",
    locationVibe: "Mussoorie Hills",
    darePrompt: "Zip across misty Himalayan pine valleys and cross the suspended Skywalk?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Feel the Valley Zip",
    povFeelMessage: "Harness clipped in — gliding smoothly above misty Himalayan deodar pines!",
    safeModeBackupId: "jim-corbett-safari",
    typicalColdFeet: [
      "Uncertain how intense the height feels compared to bungee",
      "Friends splitting between thrill-seekers and watchers",
      "Footwear, harness weight limits, and weekend queue wait times",
    ],
    officialChecks: [
      "Check published harness weight/height requirements on Bucketlistt",
      "Verify required footwear and weather operating conditions",
      "Confirm whether Skywalk & Zipline are bundled or booked separately",
    ],
  },
  "jim-corbett-safari": {
    emoji: "🐯",
    vibeTag: "Safe-Mode Classic",
    region: "Uttarakhand",
    coordinates: "29.5300° N, 78.7747° E",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "3–4 Hr Safari Zone",
    locationVibe: "Jim Corbett, Uttarakhand",
    darePrompt: "Roll into misty sal forests in an open 4x4 Gypsy with zero height stress?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s to Enter the Forest Zone",
    povFeelMessage: "Golden dawn light cutting through sal trees — fresh pugmarks along the riverbed!",
    safeModeBackupId: "rishikesh-rafting",
    typicalColdFeet: [
      "Government safari zone permits sell out fast if the group delays",
      "Confusing zone names (Bijrani, Jhirna, Dhikala) and ID requirements",
      "Early-morning reporting times for dawn Gypsy batches",
    ],
    officialChecks: [
      "Check permit lead-time and mandatory govt ID proof rules on Bucketlistt",
      "Confirm morning vs afternoon zone slot availability before locking",
      "Review Gypsy capacity (typically 6 guests) for group cost splitting",
    ],
  },
  "jaipur-hot-air-balloon": {
    emoji: "🎈",
    vibeTag: "Sunrise Bucket List",
    region: "Rajasthan",
    coordinates: "26.9855° N, 75.8513° E",
    thrillLevel: 2,
    isHighThrill: false,
    isSafeMode: true,
    durationHint: "Sunrise · 2–3 Hrs",
    locationVibe: "Amber & Aravallis, Jaipur",
    darePrompt: "Float calmly at sunrise over Jaipur's hilltop forts and Aravalli ridges?",
    lockPriceHint: "10% slot lock · Pay rest at venue",
    povActionLabel: "Hold 3s for Sunrise Lift-Off",
    povFeelMessage: "Burner roars softly — Amber Fort glowing gold in crisp dawn air below!",
    safeModeBackupId: "jim-corbett-safari",
    typicalColdFeet: [
      "Higher per-person adventure spend than weekend water sports",
      "5:00 AM wake-up call and wind-dependent sunrise clearance",
      "Checking whether everyone in the squad is okay with open baskets",
    ],
    officialChecks: [
      "Review official Bucketlistt weather-reschedule and refund policy",
      "Confirm exact sunrise pickup / launch window and minimum age",
      "Verify basket safety briefing and total per-person inclusions",
    ],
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
    label: "Entry Thrill",
    range: "₹1.5k – ₹3.5k",
    lockTodayHint: "~₹150–₹350 today (10% lock)",
    emoji: "🎒",
    tagline: "16km Ganga Rafting, Mussoorie Zipline, or entry adventure slots",
    rank: 1,
  },
  {
    id: "sweet",
    label: "Balanced Adventure",
    range: "₹4k – ₹7k",
    lockTodayHint: "~₹400–₹700 today (10% lock)",
    emoji: "✨",
    tagline: "83m Rishikesh Bungee, Tehri combo, or Jim Corbett Gypsy Safari",
    rank: 2,
  },
  {
    id: "splurge",
    label: "Multi-Thrill Pass",
    range: "₹8k – ₹12k",
    lockTodayHint: "~₹800–₹1.2k today (10% lock)",
    emoji: "🚀",
    tagline: "Stack two adventures back-to-back plus pro action camera packages",
    rank: 3,
  },
  {
    id: "ambani",
    label: "Bucketlistt Signature",
    range: "₹14k+",
    lockTodayHint: "~₹1.4k+ today (10% lock)",
    emoji: "🎈",
    tagline: "Jaipur Sunrise Hot Air Balloon & signature once-in-a-lifetime drops",
    rank: 4,
  },
];

export interface ComfortGuardrail {
  id: string;
  emoji: string;
  label: string;
  sublabel: string;
  checkAction: string;
  relevantExperiences: string[];
}

export const COMFORT_GUARDRAILS: ComfortGuardrail[] = [
  {
    id: "heights-nervous",
    emoji: "🪜",
    label: "Heights make me nervous",
    sublabel: "Prefer water or ground-level thrills — or a Safe-Mode backup.",
    checkAction:
      "Consider Safe-Mode options (16km Rafting or Corbett Safari) so nobody gets left on the sidelines.",
    relevantExperiences: ["rishikesh-bungee", "mussoorie-zipline-skywalk", "tehri-paragliding-jetski"],
  },
  {
    id: "not-strong-swimmer",
    emoji: "🛟",
    label: "Not a confident swimmer",
    sublabel: "Want to verify official non-swimmer life-jacket rules before agreeing.",
    checkAction:
      "Check official non-swimmer guidelines and buoyancy gear policy directly on Bucketlistt.",
    relevantExperiences: ["rishikesh-rafting", "tehri-paragliding-jetski"],
  },
  {
    id: "need-operator-safety",
    emoji: "📋",
    label: "Want official safety & eligibility details first",
    sublabel: "Need published weight, age, medical, and operator info before committing.",
    checkAction:
      "Consult the official Bucketlistt listing together to review operator safety docs and eligibility.",
    relevantExperiences: [
      "rishikesh-bungee",
      "rishikesh-rafting",
      "tehri-paragliding-jetski",
      "mussoorie-zipline-skywalk",
      "jim-corbett-safari",
      "jaipur-hot-air-balloon",
    ],
  },
  {
    id: "beginner-only",
    emoji: "🌱",
    label: "First-timer — want beginner-friendly only",
    sublabel: "No prior experience or intense stamina required.",
    checkAction:
      "Confirm the session is instructor-guided / tandem and verify expected physical effort.",
    relevantExperiences: [
      "rishikesh-bungee",
      "rishikesh-rafting",
      "tehri-paragliding-jetski",
      "mussoorie-zipline-skywalk",
      "jim-corbett-safari",
      "jaipur-hot-air-balloon",
    ],
  },
  {
    id: "family-or-leave",
    emoji: "🗓️",
    label: "Need family or weekend leave sign-off",
    sublabel: "Need clear timings and total cost before confirming at home or work.",
    checkAction:
      "Share the Squad Adventure Pass with weekend windows and official Bucketlistt link early.",
    relevantExperiences: [
      "rishikesh-bungee",
      "rishikesh-rafting",
      "tehri-paragliding-jetski",
      "mussoorie-zipline-skywalk",
      "jim-corbett-safari",
      "jaipur-hot-air-balloon",
    ],
  },
  {
    id: "zero-cold-feet",
    emoji: "🔥",
    label: "Zero cold feet — ready for anything!",
    sublabel: "Happy to back whichever adventure fits the whole squad.",
    checkAction:
      "Help your squad review official Bucketlistt details for anyone who still has open questions.",
    relevantExperiences: [],
  },
];

export interface WeekendOption {
  id: string;
  label: string;
  sublabel: string;
  tag?: string;
}

export const WEEKEND_OPTIONS: WeekendOption[] = [
  { id: "wk-1", label: "This Weekend", sublabel: "Sat–Sun · Spontaneous", tag: "ASAP" },
  { id: "wk-2", label: "Next Weekend", sublabel: "7 days to align", tag: "Popular" },
  { id: "wk-3", label: "In 2 Weeks", sublabel: "Easy leaves & prep" },
  { id: "wk-4", label: "Month-End", sublabel: "Payday window", tag: "Payday" },
  { id: "wk-5", label: "Long Weekend", sublabel: "Extra recovery day" },
  { id: "wk-6", label: "Flexible Anytime", sublabel: "Ready when squad locks" },
];

export const QUICK_REACTIONS = [
  { emoji: "🔥", message: "Full Send!" },
  { emoji: "🤙", message: "No 'Kal dekhte hain'!" },
  { emoji: "👋", message: "Drop your picks!" },
  { emoji: "💸", message: "Play Budget Poker!" },
  { emoji: "🛡️", message: "Check Cold Feet Shield!" },
  { emoji: "🐯", message: "Safe-Mode backup?" },
];

export const CONFESSION_PRESETS = [
  { text: "Heights make me nervous — Safe-Mode backup please", reason: "Fear" as const },
  { text: "Tight budget this month — 10% lock helps a lot", reason: "Budget" as const },
  { text: "Need 2 weeks notice to get weekend leave approved", reason: "Timing" as const },
  { text: "Not a confident swimmer — want to check gear rules", reason: "Comfort" as const },
];

export const DEMO_SQUAD_BOTS = [
  { name: "Aarav", avatar: "🪂", vibeTitle: "Full Sender", color: "#DCFCE7" },
  { name: "Meera", avatar: "🦊", vibeTitle: "Ride-or-Die", color: "#FFE6C7" },
  { name: "Kabir", avatar: "💸", vibeTitle: "Budget Hawk", color: "#FEF3C7" },
];
