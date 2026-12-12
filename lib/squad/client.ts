"use client";

import type { SquadMember, SquadRoom } from "@/types/squad";

function memberKey(code: string): string {
  return `tripsync_squad_member_${code.toUpperCase()}`;
}

function snapshotKey(code: string): string {
  return `tripsync_squad_snapshot_${code.toUpperCase()}`;
}

export function getSavedMemberId(code: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(memberKey(code));
}

export function saveMemberId(code: string, memberId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(memberKey(code), memberId);
}

export function saveRoomSnapshot(room: SquadRoom): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(snapshotKey(room.code), JSON.stringify(room));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedRoomSnapshot(code: string): SquadRoom | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(snapshotKey(code));
    return raw ? (JSON.parse(raw) as SquadRoom) : null;
  } catch {
    return null;
  }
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
  saveRoomSnapshot(data.room);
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

  let room = data.room as SquadRoom;
  const cached = getSavedRoomSnapshot(code);

  // If server restarted (Render/serverless ephemeral disk) and returned an empty re-initialized room,
  // transparently restore the user's saved room snapshot so they never lose their squad!
  if (room.members.length === 0 && cached && cached.members.length > 0) {
    try {
      const restored = await postSquadActionApi(code, {
        action: "restore",
        snapshot: cached,
      });
      room = restored.room;
    } catch {
      room = cached;
    }
  } else if (room.members.length > 0) {
    saveRoomSnapshot(room);
  }

  return room;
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
  if (data.room) {
    saveRoomSnapshot(data.room);
  }
  return data;
}
