import { NextResponse } from "next/server";
import { saveCheckResponses } from "@/lib/supabase/store";
import { saveResponsesSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = saveResponsesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid responses payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await saveCheckResponses({
      sessionId: parsed.data.sessionId,
      answers: parsed.data.answers,
    });

    return NextResponse.json(
      {
        saved: result.saved,
        storageMode: result.storageMode,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save responses" },
      { status: 500 }
    );
  }
}
