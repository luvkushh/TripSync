export type SquadGameId =
  | "lobby"
  | "swipe"
  | "budget"
  | "shield"
  | "wheel"
  | "pass";

export type SwipeChoice = "send" | "dream" | "maybe" | "bail";

export type BudgetTierId = "chill" | "sweet" | "splurge" | "ambani";

export interface SquadMember {
  id: string;
  name: string;
  avatar: string;
  vibeTitle: string;
  color: string;
  isHost: boolean;
  isDemo?: boolean;
  joinedAt: string;
  committedAt: string | null;
}

export interface LiveReaction {
  id: string;
  fromMemberId: string;
  fromName: string;
  emoji: string;
  message: string;
  createdAt: string;
}

export interface WheelSpinResult {
  experienceId: string;
  experienceName: string;
  spunBy: string;
  spunAt: string;
  rotationDeg: number;
}

export interface SquadRoom {
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  activeGame: SquadGameId;
  members: SquadMember[];
  /** memberId -> experienceId -> SwipeChoice */
  swipes: Record<string, Record<string, SwipeChoice>>;
  /** memberId -> BudgetTierId */
  budgets: Record<string, BudgetTierId>;
  budgetRevealed: boolean;
  /** memberId -> comfort guardrail IDs (strictly anonymous in group radar) */
  comfortSignals: Record<string, string[]>;
  /** memberId -> weekendId[] */
  weekends: Record<string, string[]>;
  /** Last wheel spin result */
  lastSpin: WheelSpinResult | null;
  /** Recent floating reactions / pokes */
  reactions: LiveReaction[];
  /** Optional anonymous secret confession / blocker */
  anonymousConfessions: { id: string; text: string; createdAt: string }[];
}

export interface ComputedSquadSummary {
  topAdventures: {
    experienceId: string;
    name: string;
    category: string;
    imageUrl: string;
    emoji: string;
    matchPercent: number;
    sendCount: number;
    dreamCount: number;
    bailCount: number;
    totalVotes: number;
  }[];
  winningAdventure: {
    experienceId: string;
    name: string;
    emoji: string;
    imageUrl: string;
    lockPriceHint: string;
    matchPercent: number;
    source: "swipe" | "wheel" | "default";
  };
  budgetResult: {
    votedCount: number;
    totalMembers: number;
    sweetSpotLabel: string;
    sweetSpotRange: string;
    lockTodayHint: string;
    vibeNote: string;
    isReady: boolean;
  };
  comfortRadar: {
    respondedMembers: number;
    totalMembers: number;
    signals: {
      id: string;
      emoji: string;
      label: string;
      checkAction: string;
      count: number;
      affectsWinningAdventure: boolean;
    }[];
  };
  bestWeekend: {
    id: string;
    label: string;
    sublabel: string;
    freeCount: number;
    totalMembers: number;
  } | null;
  weekendCounts: Record<string, number>;
  committedCount: number;
}
