import crypto from "crypto";
import fs from "fs";
import path from "path";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { readBlobJson, writeBlobJson } from "@/lib/storage/blob-json";
import {
  AVATAR_PRESETS,
  BUDGET_TIERS,
  DEMO_SQUAD_BOTS,
  ROAST_PROMPTS,
  WEEKEND_OPTIONS,
} from "@/data/squadGames";
import type {
  BudgetTierId,
  SquadGameId,
  SquadMember,
  SquadRoom,
  SwipeChoice,
} from "@/types/squad";

interface SquadDatabase {
  rooms: Record<string, SquadRoom>;
}

const LOCAL_SQUAD_DB_PATH = path.join(process.cwd(), ".tripsync-squads-local.json");

const globalForSquadDb = globalThis as unknown as {
  __tripSyncSquadDb?: SquadDatabase;
};

function normalizeRoom(raw: Partial<SquadRoom> & { code: string }): SquadRoom {
  const validGames: SquadGameId[] = [
    "lobby",
    "swipe",
    "budget",
    "roast",
    "wheel",
    "pass",
    "vault",
  ];
  const activeGame = validGames.includes(raw.activeGame as SquadGameId)
    ? (raw.activeGame as SquadGameId)
    : "lobby";

  return {
    code: raw.code,
    name: raw.name ?? "Rishikesh Full Send",
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    activeGame,
    members: raw.members ?? [],
    swipes: raw.swipes ?? {},
    budgets: raw.budgets ?? {},
    budgetRevealed: Boolean(raw.budgetRevealed),
    roasts: raw.roasts ?? {},
    weekends: raw.weekends ?? {},
    lastSpin: raw.lastSpin ?? null,
    reactions: raw.reactions ?? [],
    anonymousConfessions: raw.anonymousConfessions ?? [],
  };
}

function readSquadDb(): SquadDatabase {
  try {
    if (fs.existsSync(LOCAL_SQUAD_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_SQUAD_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<SquadDatabase>;
      const rooms: Record<string, SquadRoom> = {};
      for (const [k, v] of Object.entries(parsed.rooms ?? {})) {
        rooms[k] = normalizeRoom({ ...v, code: k });
      }
      const db: SquadDatabase = { rooms };
      globalForSquadDb.__tripSyncSquadDb = db;
      return db;
    }
  } catch {
    // Fall back to in-memory copy
  }

  if (!globalForSquadDb.__tripSyncSquadDb) {
    globalForSquadDb.__tripSyncSquadDb = { rooms: {} };
  }
  return globalForSquadDb.__tripSyncSquadDb;
}

function writeSquadDb(db: SquadDatabase): void {
  globalForSquadDb.__tripSyncSquadDb = db;
  try {
    fs.writeFileSync(LOCAL_SQUAD_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Read-only filesystem fallback (serverless)
  }
}

function generateRoomCode(existing: Record<string, SquadRoom>): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  for (let attempt = 0; attempt < 25; attempt++) {
    const p1 = Array.from(
      { length: 3 },
      () => letters[Math.floor(Math.random() * letters.length)]
    ).join("");
    const p2 = Array.from(
      { length: 3 },
      () => digits[Math.floor(Math.random() * digits.length)]
    ).join("");
    const code = `${p1}${p2}`;
    if (!existing[code]) return code;
  }
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

export function normalizeCode(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 10);
}

export function getSquadRoom(code: string): SquadRoom | null {
  const db = readSquadDb();
  const normalized = normalizeCode(code);
  return db.rooms[normalized] ?? null;
}

export async function loadSquadRoomFromCloud(code: string): Promise<SquadRoom | null> {
  const normalized = normalizeCode(code);
  if (normalized.length < 4) return null;
  const remote = await readBlobJson<Partial<SquadRoom>>(`squads/${normalized}.json`);
  if (!remote) return null;
  const room = normalizeRoom({ ...remote, code: normalized });
  const db = readSquadDb();
  db.rooms[normalized] = room;
  writeSquadDb(db);
  return room;
}

export async function saveSquadRoomToCloud(room: SquadRoom | null): Promise<void> {
  if (!room) return;
  await writeBlobJson(`squads/${room.code}.json`, room);
}

/**
 * Guarantees a valid room code never dead-ends on ephemeral serverless hosts.
 * If a room was wiped by a server restart, seamlessly re-initializes it with the same code.
 */
export function getOrEnsureSquadRoom(code: string): SquadRoom | null {
  const normalized = normalizeCode(code);
  if (normalized.length < 4) return null;

  const db = readSquadDb();
  if (db.rooms[normalized]) {
    return db.rooms[normalized];
  }

  const now = new Date().toISOString();
  const restored: SquadRoom = {
    code: normalized,
    name: "Rishikesh Full Send 🌊",
    createdAt: now,
    updatedAt: now,
    activeGame: "lobby",
    members: [],
    swipes: {},
    budgets: {},
    budgetRevealed: false,
    roasts: {},
    weekends: {},
    lastSpin: null,
    reactions: [],
    anonymousConfessions: [],
  };

  db.rooms[normalized] = restored;
  writeSquadDb(db);
  return restored;
}

/**
 * Restores a room snapshot from client localStorage if the server restarted and lost memory/disk state.
 */
export function restoreSquadRoomSnapshot(code: string, snapshot: Partial<SquadRoom>): SquadRoom | null {
  const normalized = normalizeCode(code);
  if (normalized.length < 4) return null;

  const db = readSquadDb();
  const existing = db.rooms[normalized];
  // Only overwrite if server has no room or has fewer members than the client snapshot
  if (existing && existing.members.length >= (snapshot.members?.length ?? 0) && existing.members.length > 0) {
    return existing;
  }

  const normalizedRoom = normalizeRoom({
    ...snapshot,
    code: normalized,
    updatedAt: new Date().toISOString(),
  });
  db.rooms[normalized] = normalizedRoom;
  writeSquadDb(db);
  return normalizedRoom;
}

export function createSquadRoom(input: {
  tripName: string;
  hostName: string;
  avatar?: string;
  vibeTitle?: string;
  color?: string;
}): { room: SquadRoom; member: SquadMember } {
  const db = readSquadDb();
  const code = generateRoomCode(db.rooms);
  const now = new Date().toISOString();
  const preset = AVATAR_PRESETS[0];

  const host: SquadMember = {
    id: crypto.randomUUID(),
    name: input.hostName.trim().slice(0, 24) || "Captain",
    avatar: input.avatar || preset.emoji,
    vibeTitle: input.vibeTitle || preset.vibeTitle,
    color: input.color || preset.color,
    isHost: true,
    joinedAt: now,
    committedAt: null,
  };

  const room: SquadRoom = {
    code,
    name: input.tripName.trim().slice(0, 48) || "Rishikesh Full Send",
    createdAt: now,
    updatedAt: now,
    activeGame: "lobby",
    members: [host],
    swipes: {},
    budgets: {},
    budgetRevealed: false,
    roasts: {},
    weekends: {},
    lastSpin: null,
    reactions: [
      {
        id: crypto.randomUUID(),
        fromMemberId: host.id,
        fromName: host.name,
        emoji: "🎉",
        message: `${host.name} opened the squad room!`,
        createdAt: now,
      },
    ],
    anonymousConfessions: [],
  };

  db.rooms[code] = room;
  writeSquadDb(db);
  return { room, member: host };
}

export function joinSquadRoom(
  code: string,
  input: { name: string; avatar?: string; vibeTitle?: string; color?: string }
): { room: SquadRoom; member: SquadMember } | null {
  const room = getOrEnsureSquadRoom(code);
  if (!room) return null;
  const db = readSquadDb();
  const normalized = normalizeCode(code);

  const now = new Date().toISOString();
  const cleanName = input.name.trim().slice(0, 24) || "Explorer";
  const preset = AVATAR_PRESETS[room.members.length % AVATAR_PRESETS.length];

  const member: SquadMember = {
    id: crypto.randomUUID(),
    name: cleanName,
    avatar: input.avatar || preset.emoji,
    vibeTitle: input.vibeTitle || preset.vibeTitle,
    color: input.color || preset.color,
    isHost: room.members.length === 0,
    joinedAt: now,
    committedAt: null,
  };

  room.members.push(member);
  room.reactions.push({
    id: crypto.randomUUID(),
    fromMemberId: member.id,
    fromName: member.name,
    emoji: member.avatar,
    message: `${member.name} jumped into the squad!`,
    createdAt: now,
  });
  room.reactions = room.reactions.slice(-20);
  room.updatedAt = now;

  db.rooms[normalized] = room;
  writeSquadDb(db);
  return { room, member };
}

export function addDemoFriendsToRoom(code: string): SquadRoom | null {
  const room = getOrEnsureSquadRoom(code);
  if (!room) return null;
  const db = readSquadDb();
  const normalized = normalizeCode(code);

  const existingDemoCount = room.members.filter((m) => m.isDemo).length;
  if (existingDemoCount >= 3) return room;

  const now = new Date().toISOString();
  const swipePool: SwipeChoice[] = ["send", "dream", "send", "bail", "send", "dream"];
  const budgetPool: BudgetTierId[] = ["sweet", "splurge", "sweet"];

  DEMO_SQUAD_BOTS.forEach((bot, idx) => {
    if (room.members.some((m) => m.name === bot.name && m.isDemo)) return;
    const botMember: SquadMember = {
      id: `demo-${crypto.randomUUID().slice(0, 8)}`,
      name: bot.name,
      avatar: bot.avatar,
      vibeTitle: bot.vibeTitle,
      color: bot.color,
      isHost: false,
      isDemo: true,
      joinedAt: now,
      committedAt: idx < 2 ? now : null,
    };
    room.members.push(botMember);

    room.swipes[botMember.id] = {};
    SAMPLE_EXPERIENCES.forEach((exp, expIdx) => {
      const pick =
        exp.id === "rishikesh-rafting"
          ? idx === 0
            ? "dream"
            : "send"
          : exp.id === "rishikesh-bungee"
            ? idx === 1
              ? "dream"
              : "send"
            : swipePool[(expIdx + idx * 2) % swipePool.length];
      room.swipes[botMember.id][exp.id] = pick;
    });

    room.budgets[botMember.id] = budgetPool[idx % budgetPool.length];
    room.weekends[botMember.id] =
      idx === 0
        ? [WEEKEND_OPTIONS[1].id, WEEKEND_OPTIONS[3].id]
        : idx === 1
          ? [WEEKEND_OPTIONS[1].id, WEEKEND_OPTIONS[2].id, WEEKEND_OPTIONS[3].id]
          : [WEEKEND_OPTIONS[1].id, WEEKEND_OPTIONS[4].id];
  });

  const allMembers = room.members;
  for (const bot of allMembers.filter((m) => m.isDemo)) {
    ROAST_PROMPTS.forEach((prompt, pIdx) => {
      if (!room.roasts[prompt.id]) room.roasts[prompt.id] = {};
      if (!room.roasts[prompt.id][bot.id]) {
        const target = allMembers[(pIdx + allMembers.indexOf(bot) + 1) % allMembers.length];
        room.roasts[prompt.id][bot.id] = target.id;
      }
    });
  }

  room.reactions.push({
    id: crypto.randomUUID(),
    fromMemberId: "system",
    fromName: "Squad Bots",
    emoji: "🤖",
    message: "Aarav, Meera & Kabir joined to test-play with you!",
    createdAt: now,
  });
  room.reactions = room.reactions.slice(-20);
  room.updatedAt = now;

  db.rooms[normalized] = room;
  writeSquadDb(db);
  return room;
}

export function updateSquadRoom(
  code: string,
  updater: (room: SquadRoom) => void
): SquadRoom | null {
  const room = getOrEnsureSquadRoom(code);
  if (!room) return null;
  const db = readSquadDb();
  const normalized = normalizeCode(code);

  updater(room);
  room.updatedAt = new Date().toISOString();
  db.rooms[normalized] = room;
  writeSquadDb(db);
  return room;
}

export function setSquadActiveGame(code: string, game: SquadGameId): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    room.activeGame = game;
  });
}

export function recordSwipeVote(
  code: string,
  memberId: string,
  experienceId: string,
  choice: SwipeChoice
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    if (!room.swipes[memberId]) room.swipes[memberId] = {};
    room.swipes[memberId][experienceId] = choice;
  });
}

export function recordBudgetChoice(
  code: string,
  memberId: string,
  tierId: BudgetTierId
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    if (!BUDGET_TIERS.some((t) => t.id === tierId)) return;
    room.budgets[memberId] = tierId;
  });
}

export function setBudgetRevealed(code: string, revealed: boolean): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    room.budgetRevealed = revealed;
  });
}

export function recordRoastVote(
  code: string,
  promptId: string,
  voterId: string,
  targetId: string
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    if (!room.roasts[promptId]) room.roasts[promptId] = {};
    room.roasts[promptId][voterId] = targetId;
  });
}

export function recordWheelSpin(
  code: string,
  memberName: string,
  experienceIds?: string[]
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    const pool =
      experienceIds && experienceIds.length > 0
        ? SAMPLE_EXPERIENCES.filter((e) => experienceIds.includes(e.id))
        : SAMPLE_EXPERIENCES;
    const validPool = pool.length > 0 ? pool : SAMPLE_EXPERIENCES;
    const winnerIndex = Math.floor(Math.random() * validPool.length);
    const winner = validPool[winnerIndex];
    const sliceDeg = 360 / validPool.length;
    const targetSliceCenter = winnerIndex * sliceDeg + sliceDeg / 2;
    const prevRotation = room.lastSpin?.rotationDeg ?? 0;
    const baseFullSpins = Math.ceil(prevRotation / 360) * 360 + 360 * 5;
    const rotationDeg = baseFullSpins + (360 - targetSliceCenter);

    room.lastSpin = {
      experienceId: winner.id,
      experienceName: winner.name,
      spunBy: memberName,
      spunAt: new Date().toISOString(),
      rotationDeg,
    };
  });
}

export function toggleWeekendAvailability(
  code: string,
  memberId: string,
  weekendId: string
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    const current = new Set(room.weekends[memberId] ?? []);
    if (current.has(weekendId)) {
      current.delete(weekendId);
    } else {
      current.add(weekendId);
    }
    room.weekends[memberId] = Array.from(current);
  });
}

export function markMemberCommitted(code: string, memberId: string): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    const member = room.members.find((m) => m.id === memberId);
    if (!member) return;
    member.committedAt = new Date().toISOString();
    room.reactions.push({
      id: crypto.randomUUID(),
      fromMemberId: member.id,
      fromName: member.name,
      emoji: "🤙",
      message: `${member.name} locked the Pinky Promise!`,
      createdAt: new Date().toISOString(),
    });
    room.reactions = room.reactions.slice(-20);
  });
}

export function addLiveReaction(
  code: string,
  memberId: string,
  emoji: string,
  message: string
): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    const member = room.members.find((m) => m.id === memberId);
    const fromName = member?.name ?? "Squad";
    room.reactions.push({
      id: crypto.randomUUID(),
      fromMemberId: memberId,
      fromName,
      emoji: emoji.slice(0, 6),
      message: message.slice(0, 80),
      createdAt: new Date().toISOString(),
    });
    room.reactions = room.reactions.slice(-20);
  });
}

export function addAnonymousConfession(code: string, text: string): SquadRoom | null {
  return updateSquadRoom(code, (room) => {
    const cleaned = text.trim().slice(0, 140);
    if (!cleaned) return;
    room.anonymousConfessions.push({
      id: crypto.randomUUID(),
      text: cleaned,
      createdAt: new Date().toISOString(),
    });
    room.anonymousConfessions = room.anonymousConfessions.slice(-12);
  });
}
