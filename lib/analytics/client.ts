"use client";

import posthog from "posthog-js";
import type { AnalyticsEventName, AnalyticsEventPayload } from "@/types";
import { getOrCreateAnonymousSessionId } from "./session";

const LOCAL_EVENTS_KEY = "coldfeet_real_events_v1";

let posthogInitialized = false;

export function initClientAnalytics(): void {
  if (typeof window === "undefined" || posthogInitialized) return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    capture_pageview: false,
    persistence: "localStorage",
    autocapture: false,
  });
  posthogInitialized = true;
}

function appendLocalEventLog(payload: AnalyticsEventPayload): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
    const list: AnalyticsEventPayload[] = raw ? JSON.parse(raw) : [];
    list.push(payload);
    // Keep latest 500 real anonymous events locally
    window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(list.slice(-500)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function trackEvent(
  eventName: AnalyticsEventName,
  options?: {
    sessionId?: string | null;
    properties?: Record<string, string | number | boolean | null>;
  }
): Promise<void> {
  if (typeof window === "undefined") return;

  const anonymousSessionId = getOrCreateAnonymousSessionId();
  const payload: AnalyticsEventPayload = {
    anonymousSessionId,
    sessionId: options?.sessionId ?? null,
    eventName,
    timestamp: new Date().toISOString(),
    properties: options?.properties ?? {},
  };

  // Persist real anonymous event locally for instant telemetry resilience
  appendLocalEventLog(payload);

  if (posthogInitialized) {
    try {
      posthog.capture(eventName, {
        ...payload.properties,
        session_id: payload.sessionId,
      });
    } catch {
      // Never block UI on third-party analytics
    }
  }

  try {
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Telemetry is best-effort and must never break the user flow
  }
}
