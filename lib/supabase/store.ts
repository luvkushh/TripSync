import crypto from "crypto";
import fs from "fs";
import path from "path";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { CHECK_QUESTIONS } from "@/data/questions";
import { RESULT_META } from "@/lib/scoring/engine";
import { isBlobStorageEnabled, readBlobJson, writeBlobJson } from "@/lib/storage/blob-json";
import { safePercentage } from "@/lib/utils";
import type {
  AnalyticsEventName,
  CheckAnswerInput,
  CheckDimension,
  DashboardDateRange,
  DashboardMetrics,
  PrimaryHesitationLabel,
  ResultCategory,
  ShareMethod,
} from "@/types";
import { getSupabaseAdmin } from "./server";

interface LocalSessionRow {
  id: string;
  anonymous_session_id: string;
  experience_id: string;
  created_at: string;
}

interface LocalResponseRow {
  id: string;
  session_id: string;
  dimension: CheckDimension;
  question_id: string;
  answer: string;
  created_at: string;
}

interface LocalInsightRow {
  id: string;
  session_id: string;
  primary_hesitation: PrimaryHesitationLabel;
  result_type: ResultCategory;
  created_at: string;
}

interface LocalShareRow {
  id: string;
  session_id: string;
  share_method: ShareMethod;
  created_at: string;
}

interface LocalOutboundRow {
  id: string;
  session_id: string;
  destination: string;
  campaign_tag: string | null;
  created_at: string;
}

interface LocalEventRow {
  id: string;
  anonymous_session_id: string;
  session_id: string | null;
  event_name: AnalyticsEventName;
  properties: Record<string, string | number | boolean | null>;
  created_at: string;
}

interface LocalDatabase {
  sessions: LocalSessionRow[];
  check_responses: LocalResponseRow[];
  insights: LocalInsightRow[];
  shares: LocalShareRow[];
  outbound_clicks: LocalOutboundRow[];
  analytics_events: LocalEventRow[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".cold-feet-local-data.json");

const EMPTY_DB: LocalDatabase = {
  sessions: [],
  check_responses: [],
  insights: [],
  shares: [],
  outbound_clicks: [],
  analytics_events: [],
};

// In-memory fallback for read-only serverless environments when Supabase is unconfigured
const globalForMemoryDb = globalThis as unknown as {
  __coldFeetMemoryDb?: LocalDatabase;
};

function readLocalDb(): LocalDatabase {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
      return {
        sessions: parsed.sessions ?? [],
        check_responses: parsed.check_responses ?? [],
        insights: parsed.insights ?? [],
        shares: parsed.shares ?? [],
        outbound_clicks: parsed.outbound_clicks ?? [],
        analytics_events: parsed.analytics_events ?? [],
      };
    }
  } catch {
    // Fall back to in-memory store
  }

  if (!globalForMemoryDb.__coldFeetMemoryDb) {
    globalForMemoryDb.__coldFeetMemoryDb = structuredClone(EMPTY_DB);
  }
  return globalForMemoryDb.__coldFeetMemoryDb;
}

function writeLocalDb(db: LocalDatabase): void {
  globalForMemoryDb.__coldFeetMemoryDb = db;
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Read-only filesystem (e.g., serverless preview without Supabase); keep in-memory copy
  }
}

const ANALYTICS_BLOB_PATH = "analytics/tripsync-events-db.json";

async function readDurableAnalyticsDb(): Promise<{
  db: LocalDatabase;
  storageMode: "blob" | "local";
}> {
  if (isBlobStorageEnabled()) {
    const remote = await readBlobJson<Partial<LocalDatabase>>(ANALYTICS_BLOB_PATH);
    if (remote) {
      const normalized: LocalDatabase = {
        sessions: remote.sessions ?? [],
        check_responses: remote.check_responses ?? [],
        insights: remote.insights ?? [],
        shares: remote.shares ?? [],
        outbound_clicks: remote.outbound_clicks ?? [],
        analytics_events: remote.analytics_events ?? [],
      };
      globalForMemoryDb.__coldFeetMemoryDb = normalized;
      return { db: normalized, storageMode: "blob" };
    }
    return { db: readLocalDb(), storageMode: "blob" };
  }
  return { db: readLocalDb(), storageMode: "local" };
}

async function writeDurableAnalyticsDb(db: LocalDatabase): Promise<"blob" | "local"> {
  writeLocalDb(db);
  if (isBlobStorageEnabled()) {
    const ok = await writeBlobJson(ANALYTICS_BLOB_PATH, db);
    if (ok) return "blob";
  }
  return "local";
}

function getCutoffDate(range: DashboardDateRange): Date | null {
  const now = new Date();
  if (range === "all") return null;
  if (range === "today") {
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    return startOfDay;
  }
  const days = range === "7d" ? 7 : 30;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

function isWithinRange(iso: string, cutoff: Date | null): boolean {
  if (!cutoff) return true;
  const ts = new Date(iso);
  return !Number.isNaN(ts.getTime()) && ts >= cutoff;
}

export async function createSessionRecord(input: {
  anonymousSessionId: string;
  experienceId: string;
}): Promise<{ id: string; storageMode: "supabase" | "local" }> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("sessions")
      .insert({
        anonymous_session_id: input.anonymousSessionId,
        experience_id: input.experienceId,
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      return { id: data.id, storageMode: "supabase" };
    }
  }

  const db = readLocalDb();
  const id = crypto.randomUUID();
  db.sessions.push({
    id,
    anonymous_session_id: input.anonymousSessionId,
    experience_id: input.experienceId,
    created_at: new Date().toISOString(),
  });
  writeLocalDb(db);
  return { id, storageMode: "local" };
}

export async function saveCheckResponses(input: {
  sessionId: string;
  answers: CheckAnswerInput[];
}): Promise<{ saved: number; storageMode: "supabase" | "local" }> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    // Replace any existing responses for this session so going Back and editing doesn't duplicate
    await supabase.from("check_responses").delete().eq("session_id", input.sessionId);

    const rows = input.answers.map((ans) => ({
      session_id: input.sessionId,
      dimension: ans.dimension,
      question_id: ans.questionId,
      answer: ans.answer,
    }));

    const { error } = await supabase.from("check_responses").insert(rows);
    if (!error) {
      return { saved: rows.length, storageMode: "supabase" };
    }
  }

  const db = readLocalDb();
  db.check_responses = db.check_responses.filter(
    (r) => r.session_id !== input.sessionId
  );
  const now = new Date().toISOString();
  for (const ans of input.answers) {
    db.check_responses.push({
      id: crypto.randomUUID(),
      session_id: input.sessionId,
      dimension: ans.dimension,
      question_id: ans.questionId,
      answer: ans.answer,
      created_at: now,
    });
  }
  writeLocalDb(db);
  return { saved: input.answers.length, storageMode: "local" };
}

export async function saveInsightRecord(input: {
  sessionId: string;
  primaryHesitation: PrimaryHesitationLabel;
  resultType: ResultCategory;
}): Promise<{ id: string; storageMode: "supabase" | "local" }> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("insights")
      .upsert(
        {
          session_id: input.sessionId,
          primary_hesitation: input.primaryHesitation,
          result_type: input.resultType,
        },
        { onConflict: "session_id" }
      )
      .select("id")
      .single();

    if (!error && data?.id) {
      return { id: data.id, storageMode: "supabase" };
    }
  }

  const db = readLocalDb();
  const existingIdx = db.insights.findIndex((i) => i.session_id === input.sessionId);
  const id = existingIdx >= 0 ? db.insights[existingIdx].id : crypto.randomUUID();
  const row: LocalInsightRow = {
    id,
    session_id: input.sessionId,
    primary_hesitation: input.primaryHesitation,
    result_type: input.resultType,
    created_at: new Date().toISOString(),
  };
  if (existingIdx >= 0) {
    db.insights[existingIdx] = row;
  } else {
    db.insights.push(row);
  }
  writeLocalDb(db);
  return { id, storageMode: "local" };
}

export async function saveShareRecord(input: {
  sessionId: string;
  shareMethod: ShareMethod;
}): Promise<{ id: string; storageMode: "supabase" | "local" }> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("shares")
      .insert({
        session_id: input.sessionId,
        share_method: input.shareMethod,
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      return { id: data.id, storageMode: "supabase" };
    }
  }

  const db = readLocalDb();
  const id = crypto.randomUUID();
  db.shares.push({
    id,
    session_id: input.sessionId,
    share_method: input.shareMethod,
    created_at: new Date().toISOString(),
  });
  writeLocalDb(db);
  return { id, storageMode: "local" };
}

export async function saveOutboundClickRecord(input: {
  sessionId: string;
  destination: string;
  campaignTag: string | null;
}): Promise<{ id: string; storageMode: "supabase" | "local" }> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("outbound_clicks")
      .insert({
        session_id: input.sessionId,
        destination: input.destination,
        campaign_tag: input.campaignTag,
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      return { id: data.id, storageMode: "supabase" };
    }
  }

  const db = readLocalDb();
  const id = crypto.randomUUID();
  db.outbound_clicks.push({
    id,
    session_id: input.sessionId,
    destination: input.destination,
    campaign_tag: input.campaignTag,
    created_at: new Date().toISOString(),
  });
  writeLocalDb(db);
  return { id, storageMode: "local" };
}

export async function saveAnalyticsEvent(input: {
  anonymousSessionId: string;
  sessionId?: string | null;
  eventName: AnalyticsEventName;
  properties?: Record<string, string | number | boolean | null>;
  timestamp?: string;
}): Promise<{ storageMode: "supabase" | "blob" | "local" }> {
  const createdAt = input.timestamp || new Date().toISOString();
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("analytics_events").insert({
      anonymous_session_id: input.anonymousSessionId,
      session_id: input.sessionId ?? null,
      event_name: input.eventName,
      properties: input.properties ?? {},
      created_at: createdAt,
    });
    if (!error) {
      return { storageMode: "supabase" };
    }
  }

  const { db } = await readDurableAnalyticsDb();
  db.analytics_events.push({
    id: crypto.randomUUID(),
    anonymous_session_id: input.anonymousSessionId,
    session_id: input.sessionId ?? null,
    event_name: input.eventName,
    properties: input.properties ?? {},
    created_at: createdAt,
  });
  const mode = await writeDurableAnalyticsDb(db);
  return { storageMode: mode };
}

export async function getAggregatedDashboardMetrics(
  dateRange: DashboardDateRange
): Promise<DashboardMetrics> {
  const cutoff = getCutoffDate(dateRange);
  const cutoffIso = cutoff ? cutoff.toISOString() : null;

  let storageMode: "supabase" | "blob" | "local" = "local";
  let sessions: LocalSessionRow[] = [];
  let responses: LocalResponseRow[] = [];
  let insights: LocalInsightRow[] = [];
  let shares: LocalShareRow[] = [];
  let outboundClicks: LocalOutboundRow[] = [];
  let events: LocalEventRow[] = [];

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const buildQuery = (table: string) => {
      const q = supabase.from(table).select("*");
      return cutoffIso ? q.gte("created_at", cutoffIso) : q;
    };

    const [sRes, rRes, iRes, shRes, oRes, eRes] = await Promise.all([
      buildQuery("sessions"),
      buildQuery("check_responses"),
      buildQuery("insights"),
      buildQuery("shares"),
      buildQuery("outbound_clicks"),
      buildQuery("analytics_events"),
    ]);

    if (!sRes.error && !rRes.error && !iRes.error && !shRes.error && !oRes.error && !eRes.error) {
      storageMode = "supabase";
      sessions = (sRes.data ?? []) as LocalSessionRow[];
      responses = (rRes.data ?? []) as LocalResponseRow[];
      insights = (iRes.data ?? []) as LocalInsightRow[];
      shares = (shRes.data ?? []) as LocalShareRow[];
      outboundClicks = (oRes.data ?? []) as LocalOutboundRow[];
      events = (eRes.data ?? []) as LocalEventRow[];
    }
  }

  if (storageMode !== "supabase") {
    const durable = await readDurableAnalyticsDb();
    storageMode = durable.storageMode;
    const db = durable.db;
    sessions = db.sessions.filter((r) => isWithinRange(r.created_at, cutoff));
    responses = db.check_responses.filter((r) => isWithinRange(r.created_at, cutoff));
    insights = db.insights.filter((r) => isWithinRange(r.created_at, cutoff));
    shares = db.shares.filter((r) => isWithinRange(r.created_at, cutoff));
    outboundClicks = db.outbound_clicks.filter((r) => isWithinRange(r.created_at, cutoff));
    events = db.analytics_events.filter((r) => isWithinRange(r.created_at, cutoff));
  }

  // Unique anonymous sessions across both sessions and telemetry events
  const uniqueAnonSet = new Set<string>();
  for (const s of sessions) uniqueAnonSet.add(s.anonymous_session_id);
  for (const e of events) uniqueAnonSet.add(e.anonymous_session_id);

  const countEvents = (name: AnalyticsEventName) =>
    events.filter((e) => e.event_name === name).length;

  const checkStarts = Math.max(countEvents("check_started"), sessions.length);
  const checkCompletions = Math.max(insights.length, countEvents("check_completed"));
  const shareActions = Math.max(shares.length, countEvents("receipt_shared"));
  const qualifiedOutboundClicks = Math.max(
    outboundClicks.length,
    countEvents("outbound_handoff_completed")
  );

  // Hesitation breakdown across all 4 categories
  const allCategories: ResultCategory[] = [
    "budget_clarity",
    "more_information",
    "scheduling_conflict",
    "group_decision",
  ];
  const totalInsights = insights.length;
  const hesitationBreakdown = allCategories.map((cat) => {
    const count = insights.filter((i) => i.result_type === cat).length;
    return {
      resultType: cat,
      label: RESULT_META[cat].label,
      count,
      percentage: safePercentage(count, totalInsights),
    };
  });

  // Most common response per dimension
  const topResponsesByDimension = CHECK_QUESTIONS.map((q) => {
    const dimResponses = responses.filter((r) => r.dimension === q.dimension);
    const counts = new Map<string, number>();
    for (const r of dimResponses) {
      counts.set(r.answer, (counts.get(r.answer) ?? 0) + 1);
    }

    const sorted = Array.from(counts.entries())
      .map(([answer, count]) => ({
        answer,
        count,
        percentage: safePercentage(count, dimResponses.length),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      dimension: q.dimension,
      dimensionTitle: q.dimensionTitle,
      totalResponses: dimResponses.length,
      topAnswer: sorted[0]?.answer ?? null,
      topCount: sorted[0]?.count ?? 0,
      topPercentage: sorted[0]?.percentage ?? 0,
      breakdown: sorted,
    };
  });

  // User journey funnel
  const funnelSteps: { step: string; eventName: AnalyticsEventName; count: number }[] = [
    {
      step: "Landing page visits",
      eventName: "landing_viewed",
      count: countEvents("landing_viewed"),
    },
    {
      step: "Experience selections",
      eventName: "experience_selected",
      count: Math.max(countEvents("experience_selected"), sessions.length),
    },
    {
      step: "Check completions",
      eventName: "check_completed",
      count: checkCompletions,
    },
    {
      step: "Result views",
      eventName: "result_viewed",
      count: countEvents("result_viewed"),
    },
    {
      step: "Share actions",
      eventName: "receipt_shared",
      count: shareActions,
    },
    {
      step: "Eligible outbound handoffs",
      eventName: "outbound_handoff_completed",
      count: qualifiedOutboundClicks,
    },
  ];

  const journeyFunnel = funnelSteps.map((item, idx) => ({
    ...item,
    conversionFromPrev:
      idx === 0
        ? null
        : funnelSteps[idx - 1].count > 0
          ? safePercentage(item.count, funnelSteps[idx - 1].count)
          : 0,
  }));

  // Experience breakdown
  const expCounts = new Map<string, number>();
  for (const s of sessions) {
    expCounts.set(s.experience_id, (expCounts.get(s.experience_id) ?? 0) + 1);
  }
  const topExperiences = Array.from(expCounts.entries())
    .map(([experienceId, count]) => ({
      experienceId,
      name:
        SAMPLE_EXPERIENCES.find((e) => e.id === experienceId)?.name ?? experienceId,
      sessions: count,
    }))
    .sort((a, b) => b.sessions - a.sessions);

  // Real anonymous Squad & Bucketlistt Funnel metrics (never fabricated)
  const roomsCreated = countEvents("room_created");
  const friendsJoined = countEvents("friend_joined");
  const gamesCompleted = countEvents("game_completed");
  const budgetsRevealed = countEvents("budget_revealed");
  const boardingPassesShared = countEvents("boarding_pass_shared");
  const bucketlisttClicks = countEvents("bucketlistt_click");
  const photosDropped = countEvents("photo_dropped");
  const stealTripClicks = countEvents("steal_trip_clicked");

  const beforeEvents = events.filter((e) => e.event_name === "before_intent_logged");
  const beforeReadyCount = beforeEvents.filter(
    (e) => e.properties?.mood === "ready_to_book"
  ).length;
  const beforeColdFeetCount = beforeEvents.filter(
    (e) => e.properties?.mood === "cold_feet_browsing"
  ).length;
  const beforeReadyRate = safePercentage(
    beforeReadyCount,
    beforeReadyCount + beforeColdFeetCount
  );

  const pulseEvents = events.filter((e) => e.event_name === "booking_intent_pulse");
  const bookingIntentYes = pulseEvents.filter(
    (e) => e.properties?.intent === "yes_book_now"
  ).length;
  const bookingIntentThinking = pulseEvents.filter(
    (e) => e.properties?.intent === "still_thinking"
  ).length;
  const bookingIntentYesRate = safePercentage(
    bookingIntentYes,
    bookingIntentYes + bookingIntentThinking
  );

  // Real hesitation reasons (Budget / Fear / Dates) combined across squad events + solo check insights
  const hesitationCounts: Record<"Budget" | "Fear" | "Dates", number> = {
    Budget: 0,
    Fear: 0,
    Dates: 0,
  };
  for (const e of events) {
    if (e.event_name === "hesitation_logged") {
      const r = e.properties?.reason;
      if (r === "Budget" || r === "Fear" || r === "Dates") {
        hesitationCounts[r] += 1;
      }
    }
  }
  for (const ins of insights) {
    if (ins.result_type === "budget_clarity") hesitationCounts.Budget += 1;
    else if (ins.result_type === "more_information") hesitationCounts.Fear += 1;
    else if (ins.result_type === "scheduling_conflict") hesitationCounts.Dates += 1;
  }
  const totalHesitationSignals =
    hesitationCounts.Budget + hesitationCounts.Fear + hesitationCounts.Dates;
  const hesitationReasons = (["Budget", "Fear", "Dates"] as const)
    .map((reason) => ({
      reason,
      count: hesitationCounts[reason],
      percentage: safePercentage(hesitationCounts[reason], totalHesitationSignals),
    }))
    .sort((a, b) => b.count - a.count);
  const topHesitationReason =
    hesitationReasons[0] && hesitationReasons[0].count > 0
      ? hesitationReasons[0].reason
      : null;

  return {
    storageMode,
    dateRange,
    generatedAt: new Date().toISOString(),
    engagement: {
      uniqueSessions: uniqueAnonSet.size,
      checkStarts,
      checkCompletions,
      completionRate: safePercentage(checkCompletions, checkStarts),
      shareActions: shareActions + boardingPassesShared,
      shareRate: safePercentage(shareActions, checkCompletions),
      qualifiedOutboundClicks: qualifiedOutboundClicks + bucketlisttClicks,
      outboundCtr: safePercentage(qualifiedOutboundClicks, checkCompletions),
    },
    squadPitch: {
      roomsCreated,
      friendsJoined,
      gamesCompleted,
      budgetsRevealed,
      boardingPassesShared,
      bucketlisttClicks,
      photosDropped,
      stealTripClicks,
      beforeReadyCount,
      beforeColdFeetCount,
      beforeReadyRate,
      bookingIntentYes,
      bookingIntentThinking,
      bookingIntentYesRate,
      hesitationReasons,
      topHesitationReason,
    },
    hesitationBreakdown,
    topResponsesByDimension,
    journeyFunnel,
    topExperiences,
  };
}
