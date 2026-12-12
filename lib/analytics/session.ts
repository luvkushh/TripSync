"use client";

import type { StoredSessionFlow } from "@/types";

const ANON_KEY = "cold_feet_anon_id_v1";
const FLOW_KEY = "cold_feet_flow_v1";

function generateRandomId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function getOrCreateAnonymousSessionId(): string {
  if (typeof window === "undefined") {
    return "anon_ssr";
  }
  try {
    const existing = window.localStorage.getItem(ANON_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const created = generateRandomId("cf");
    window.localStorage.setItem(ANON_KEY, created);
    return created;
  } catch {
    return generateRandomId("cf");
  }
}

export function loadStoredFlow(): StoredSessionFlow | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(FLOW_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSessionFlow;
  } catch {
    return null;
  }
}

export function saveStoredFlow(flow: StoredSessionFlow): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(FLOW_KEY, JSON.stringify(flow));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function clearStoredFlow(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(FLOW_KEY);
  } catch {
    // Ignore
  }
}
