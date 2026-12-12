import { NextResponse } from "next/server";
import { saveAnalyticsEvent } from "@/lib/supabase/store";
import { analyticsEventSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = analyticsEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid analytics event", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await saveAnalyticsEvent({
      anonymousSessionId: parsed.data.anonymousSessionId,
      sessionId: parsed.data.sessionId ?? null,
      eventName: parsed.data.eventName,
      properties: parsed.data.properties,
      timestamp: parsed.data.timestamp,
    });

    return NextResponse.json(
      { ok: true, storageMode: result.storageMode },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to store analytics event" },
      { status: 500 }
    );
  }
}
