import { NextResponse } from "next/server";
import { saveShareRecord } from "@/lib/supabase/store";
import { createShareSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createShareSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid share payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const record = await saveShareRecord({
      sessionId: parsed.data.sessionId,
      shareMethod: parsed.data.shareMethod,
    });

    return NextResponse.json(
      {
        shareId: record.id,
        storageMode: record.storageMode,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to record share event" },
      { status: 500 }
    );
  }
}
