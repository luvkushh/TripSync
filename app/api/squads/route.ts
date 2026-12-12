import { NextResponse } from "next/server";
import { z } from "zod";
import { createSquadRoom, saveSquadRoomToCloud } from "@/lib/squad/store";

const CreateSquadSchema = z.object({
  tripName: z.string().trim().min(1).max(48),
  hostName: z.string().trim().min(1).max(24),
  avatar: z.string().max(8).optional(),
  vibeTitle: z.string().max(32).optional(),
  color: z.string().max(24).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateSquadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a trip name and your nickname." },
        { status: 400 }
      );
    }

    const { room, member } = createSquadRoom(parsed.data);
    await saveSquadRoomToCloud(room);
    return NextResponse.json({ room, member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not create squad room right now." },
      { status: 500 }
    );
  }
}
