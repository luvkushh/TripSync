import { NextResponse } from "next/server";
import { getExperienceById } from "@/data/experiences";
import { createSessionRecord } from "@/lib/supabase/store";
import { createSessionSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid session payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const experience = getExperienceById(parsed.data.experienceId);
    if (!experience) {
      return NextResponse.json(
        { error: "Unknown experience selected" },
        { status: 400 }
      );
    }

    const record = await createSessionRecord({
      anonymousSessionId: parsed.data.anonymousSessionId,
      experienceId: experience.id,
    });

    return NextResponse.json(
      {
        sessionId: record.id,
        experienceId: experience.id,
        storageMode: record.storageMode,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create session" },
      { status: 500 }
    );
  }
}
