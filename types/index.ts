export type ExperienceCategory = "Air" | "Water" | "Heights" | "Wildlife";

export interface Experience {
  id: string;
  name: string;
  category: ExperienceCategory;
  description: string;
  imageUrl: string;
  sourceLabel: string;
  sourceUrl: string | null;
  verifiedAt: string;
  isSampleData: boolean;
}

export type CheckDimension = "wallet" | "comfort" | "date" | "priority";

export type ResultCategory =
  | "budget_clarity"
  | "more_information"
  | "scheduling_conflict"
  | "group_decision";

export type PrimaryHesitationLabel =
  | "Budget Clarity Needed"
  | "More Information Needed"
  | "Scheduling Conflict"
  | "Group Decision Pending";

export interface CheckOption {
  id: string;
  label: string;
  sublabel: string;
  weights: Partial<Record<ResultCategory, number>>;
  flagsComfortBoundary?: boolean;
}

export interface CheckQuestion {
  id: string;
  dimension: CheckDimension;
  dimensionBadge: string;
  dimensionTitle: string;
  question: string;
  helperText: string;
  options: CheckOption[];
}

export interface CheckAnswerInput {
  dimension: CheckDimension;
  questionId: string;
  optionId: string;
  answer: string;
}

export interface ComputedInsight {
  resultType: ResultCategory;
  primaryHesitation: PrimaryHesitationLabel;
  shortTagline: string;
  explanation: string;
  nextStepTitle: string;
  nextStepBody: string;
  checklist: string[];
  contributingAnswers: {
    dimension: CheckDimension;
    dimensionTitle: string;
    question: string;
    answer: string;
  }[];
  hasComfortBoundary: boolean;
  scores: Record<ResultCategory, number>;
}

export type ShareMethod = "web_share" | "copy_link" | "copy_text";

export type AnalyticsEventName =
  | "landing_viewed"
  | "check_started"
  | "experience_selected"
  | "question_answered"
  | "check_completed"
  | "result_viewed"
  | "receipt_generated"
  | "receipt_shared"
  | "outbound_handoff_attempted"
  | "outbound_handoff_completed"
  // TripSync Viral Squad + Bucketlistt Funnel Events
  | "room_created"
  | "friend_joined"
  | "game_completed"
  | "budget_revealed"
  | "boarding_pass_shared"
  | "bucketlistt_click"
  | "booking_intent_pulse"
  | "before_intent_logged"
  | "hesitation_logged"
  | "photo_dropped"
  | "steal_trip_clicked";

export interface AnalyticsEventPayload {
  anonymousSessionId: string;
  sessionId?: string | null;
  eventName: AnalyticsEventName;
  timestamp: string;
  properties?: Record<string, string | number | boolean | null>;
}

export interface StoredSessionFlow {
  anonymousSessionId: string;
  sessionId: string;
  experienceId: string;
  answers: CheckAnswerInput[];
  insight: ComputedInsight | null;
  completedAt: string | null;
}

export type DashboardDateRange = "today" | "7d" | "30d" | "all";

export interface SquadPitchMetrics {
  roomsCreated: number;
  friendsJoined: number;
  gamesCompleted: number;
  budgetsRevealed: number;
  boardingPassesShared: number;
  bucketlisttClicks: number;
  photosDropped: number;
  stealTripClicks: number;
  beforeReadyCount: number;
  beforeColdFeetCount: number;
  beforeReadyRate: number;
  bookingIntentYes: number;
  bookingIntentThinking: number;
  bookingIntentYesRate: number;
  hesitationReasons: {
    reason: "Budget" | "Fear" | "Dates";
    count: number;
    percentage: number;
  }[];
  topHesitationReason: string | null;
}

export interface DashboardMetrics {
  storageMode: "supabase" | "blob" | "local";
  dateRange: DashboardDateRange;
  generatedAt: string;
  engagement: {
    uniqueSessions: number;
    checkStarts: number;
    checkCompletions: number;
    completionRate: number;
    shareActions: number;
    shareRate: number;
    qualifiedOutboundClicks: number;
    outboundCtr: number;
  };
  squadPitch: SquadPitchMetrics;
  hesitationBreakdown: {
    resultType: ResultCategory;
    label: PrimaryHesitationLabel;
    count: number;
    percentage: number;
  }[];
  topResponsesByDimension: {
    dimension: CheckDimension;
    dimensionTitle: string;
    totalResponses: number;
    topAnswer: string | null;
    topCount: number;
    topPercentage: number;
    breakdown: {
      answer: string;
      count: number;
      percentage: number;
    }[];
  }[];
  journeyFunnel: {
    step: string;
    eventName: AnalyticsEventName;
    count: number;
    conversionFromPrev: number | null;
  }[];
  topExperiences: {
    experienceId: string;
    name: string;
    sessions: number;
  }[];
}
