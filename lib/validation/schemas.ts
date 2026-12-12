import { z } from "zod";

export const createSessionSchema = z.object({
  anonymousSessionId: z.string().min(8).max(128),
  experienceId: z.string().min(2).max(100),
});

export const answerItemSchema = z.object({
  dimension: z.enum(["wallet", "comfort", "date", "priority"]),
  questionId: z.string().min(2).max(64),
  optionId: z.string().min(2).max(80),
  answer: z.string().min(1).max(240),
});

export const saveResponsesSchema = z.object({
  sessionId: z.string().min(4).max(128),
  answers: z.array(answerItemSchema).min(1).max(10),
});

export const createInsightSchema = z.object({
  sessionId: z.string().min(4).max(128),
  answers: z.array(answerItemSchema).min(1).max(10),
});

export const createShareSchema = z.object({
  sessionId: z.string().min(4).max(128),
  shareMethod: z.enum(["web_share", "copy_link", "copy_text"]),
});

export const createOutboundSchema = z.object({
  sessionId: z.string().min(4).max(128),
  experienceId: z.string().min(2).max(100),
  isAdultConfirmed: z.literal(true, {
    errorMap: () => ({
      message: "Age eligibility confirmation (18+) is required for external handoff.",
    }),
  }),
  acknowledgesDisclaimer: z.literal(true, {
    errorMap: () => ({
      message: "Informational disclaimer acknowledgment is required.",
    }),
  }),
});

export const analyticsEventSchema = z.object({
  anonymousSessionId: z.string().min(8).max(128),
  sessionId: z.string().min(4).max(128).nullable().optional(),
  eventName: z.enum([
    "landing_viewed",
    "check_started",
    "experience_selected",
    "question_answered",
    "check_completed",
    "result_viewed",
    "receipt_generated",
    "receipt_shared",
    "outbound_handoff_attempted",
    "outbound_handoff_completed",
    "room_created",
    "friend_joined",
    "game_completed",
    "budget_revealed",
    "boarding_pass_shared",
    "bucketlistt_click",
    "booking_intent_pulse",
    "before_intent_logged",
    "hesitation_logged",
    "photo_dropped",
    "steal_trip_clicked",
  ]),
  timestamp: z.string().optional(),
  properties: z
    .record(z.union([z.string(), z.number(), z.boolean(), z.null()]))
    .optional(),
});

export const dashboardAuthSchema = z.object({
  password: z.string().min(1).max(200),
});
