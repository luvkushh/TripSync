import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addAnonymousConfession,
  addDemoFriendsToRoom,
  addLiveReaction,
  getOrEnsureSquadRoom,
  joinSquadRoom,
  loadSquadRoomFromCloud,
  markMemberCommitted,
  recordBudgetChoice,
  recordRoastVote,
  recordSwipeVote,
  recordWheelSpin,
  restoreSquadRoomSnapshot,
  saveSquadRoomToCloud,
  setBudgetRevealed,
  setSquadActiveGame,
  toggleWeekendAvailability,
} from "@/lib/squad/store";

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("join"),
    name: z.string().trim().min(1).max(24),
    avatar: z.string().max(8).optional(),
    vibeTitle: z.string().max(32).optional(),
    color: z.string().max(24).optional(),
  }),
  z.object({
    action: z.literal("add_demo_squad"),
  }),
  z.object({
    action: z.literal("set_game"),
    game: z.enum(["lobby", "swipe", "budget", "roast", "wheel", "pass", "vault"]),
  }),
  z.object({
    action: z.literal("swipe"),
    memberId: z.string().min(1),
    experienceId: z.string().min(1),
    choice: z.enum(["send", "dream", "maybe", "bail"]),
  }),
  z.object({
    action: z.literal("budget"),
    memberId: z.string().min(1),
    tierId: z.enum(["chill", "sweet", "splurge", "ambani"]),
  }),
  z.object({
    action: z.literal("reveal_budget"),
    revealed: z.boolean(),
  }),
  z.object({
    action: z.literal("roast"),
    promptId: z.string().min(1),
    voterId: z.string().min(1),
    targetId: z.string().min(1),
  }),
  z.object({
    action: z.literal("spin"),
    memberName: z.string().min(1).max(24),
    experienceIds: z.array(z.string()).optional(),
  }),
  z.object({
    action: z.literal("weekend"),
    memberId: z.string().min(1),
    weekendId: z.string().min(1),
  }),
  z.object({
    action: z.literal("commit"),
    memberId: z.string().min(1),
  }),
  z.object({
    action: z.literal("react"),
    memberId: z.string().min(1),
    emoji: z.string().min(1).max(6),
    message: z.string().min(1).max(80),
  }),
  z.object({
    action: z.literal("confess"),
    text: z.string().trim().min(1).max(140),
  }),
  z.object({
    action: z.literal("restore"),
    snapshot: z.record(z.unknown()),
  }),
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  await loadSquadRoomFromCloud(code);
  const room = getOrEnsureSquadRoom(code);
  if (!room) {
    return NextResponse.json(
      { error: "Please use a valid room code." },
      { status: 400 }
    );
  }
  return NextResponse.json({ room });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const body = await request.json();
    const parsed = ActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid squad action payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await loadSquadRoomFromCloud(code);

    if (data.action === "join") {
      const joined = joinSquadRoom(code, {
        name: data.name,
        avatar: data.avatar,
        vibeTitle: data.vibeTitle,
        color: data.color,
      });
      if (!joined) {
        return NextResponse.json({ error: "Squad room not found." }, { status: 404 });
      }
      await saveSquadRoomToCloud(joined.room);
      return NextResponse.json(joined);
    }

    let room = null;
    switch (data.action) {
      case "add_demo_squad":
        room = addDemoFriendsToRoom(code);
        break;
      case "set_game":
        room = setSquadActiveGame(code, data.game);
        break;
      case "swipe":
        room = recordSwipeVote(code, data.memberId, data.experienceId, data.choice);
        break;
      case "budget":
        room = recordBudgetChoice(code, data.memberId, data.tierId);
        break;
      case "reveal_budget":
        room = setBudgetRevealed(code, data.revealed);
        break;
      case "roast":
        room = recordRoastVote(code, data.promptId, data.voterId, data.targetId);
        break;
      case "spin":
        room = recordWheelSpin(code, data.memberName, data.experienceIds);
        break;
      case "weekend":
        room = toggleWeekendAvailability(code, data.memberId, data.weekendId);
        break;
      case "commit":
        room = markMemberCommitted(code, data.memberId);
        break;
      case "react":
        room = addLiveReaction(code, data.memberId, data.emoji, data.message);
        break;
      case "confess":
        room = addAnonymousConfession(code, data.text);
        break;
      case "restore":
        room = restoreSquadRoomSnapshot(code, data.snapshot);
        break;
    }

    if (!room) {
      return NextResponse.json({ error: "Squad room not found." }, { status: 404 });
    }

    await saveSquadRoomToCloud(room);
    return NextResponse.json({ room });
  } catch {
    return NextResponse.json(
      { error: "Could not update squad room." },
      { status: 500 }
    );
  }
}
