import { NextResponse } from "next/server";
import { saveOutboundClickRecord } from "@/lib/supabase/store";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";
import { createOutboundSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOutboundSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Eligibility confirmation (18+) and disclaimer acknowledgment are required before external handoff.",
          details: parsed.error.flatten(),
        },
        { status: 403 }
      );
    }

    const target = buildBucketlisttHandoffTarget(parsed.data.experienceId);
    if (!target.isConfigured || !target.destinationUrl) {
      return NextResponse.json(
        {
          error:
            "External Bucketlistt destination URL is not configured in environment variables.",
        },
        { status: 503 }
      );
    }

    const record = await saveOutboundClickRecord({
      sessionId: parsed.data.sessionId,
      destination: target.destinationUrl,
      campaignTag: target.campaignTag,
    });

    return NextResponse.json(
      {
        outboundClickId: record.id,
        destinationUrl: target.destinationUrl,
        campaignTag: target.campaignTag,
        storageMode: record.storageMode,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to complete outbound handoff" },
      { status: 500 }
    );
  }
}
