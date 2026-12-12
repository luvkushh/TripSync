import { NextResponse } from "next/server";
import { isInsightsAuthenticated } from "@/lib/auth/dashboard-auth";
import { getAggregatedDashboardMetrics } from "@/lib/supabase/store";
import type { DashboardDateRange } from "@/types";

const VALID_RANGES: DashboardDateRange[] = ["today", "7d", "30d", "all"];

export async function GET(request: Request) {
  const authenticated = await isInsightsAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") ?? "30d") as DashboardDateRange;
  const range: DashboardDateRange = VALID_RANGES.includes(rawRange) ? rawRange : "30d";

  try {
    const metrics = await getAggregatedDashboardMetrics(range);
    return NextResponse.json(metrics);
  } catch {
    return NextResponse.json(
      { error: "Failed to load aggregated insights." },
      { status: 500 }
    );
  }
}
