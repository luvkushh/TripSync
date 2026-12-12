"use client";

import type { SquadMember, SquadRoom } from "@/types/squad";

function memberKey(code: string): string {
  return `tripsync_squad_member_${code.toUpperCase()}`;
}

export function getSavedMemberId(code: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(memberKey(code));
}

export function saveMemberId(code: string, memberId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(memberKey(code), memberId);
}

export async function createSquadRoomApi(payload: {
  tripName: string;
  hostName: string;
  avatar: string;
  vibeTitle: string;
  color: string;
}): Promise<{ room: SquadRoom; member: SquadMember }> {
  const res = await fetch("/api/squads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Could not create squad room");
  }
  saveMemberId(data.room.code, data.member.id);
  return data;
}

export async function fetchSquadRoomApi(code: string): Promise<SquadRoom> {
  const res = await fetch(`/api/squads/${encodeURIComponent(code)}`, {
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Squad room not found");
  }
  return data.room as SquadRoom;
}

export async function postSquadActionApi(
  code: string,
  payload: Record<string, unknown>
): Promise<{ room: SquadRoom; member?: SquadMember }> {
  const res = await fetch(`/api/squads/${encodeURIComponent(code)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Action failed");
  }
  if (data.member?.id) {
    saveMemberId(code, data.member.id);
  }
  return data;
}
