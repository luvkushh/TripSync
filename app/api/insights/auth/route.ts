import { NextResponse } from "next/server";
import {
  clearInsightsSessionCookie,
  getExpectedPassword,
  isInsightsAuthenticated,
  setInsightsSessionCookie,
} from "@/lib/auth/dashboard-auth";
import { dashboardAuthSchema } from "@/lib/validation/schemas";

export async function GET() {
  const authenticated = await isInsightsAuthenticated();
  const { isDefault } = getExpectedPassword();
  return NextResponse.json({
    authenticated,
    usingDefaultLocalPassword: isDefault,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = dashboardAuthSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter the team passcode." }, { status: 400 });
    }

    const { password } = getExpectedPassword();
    if (parsed.data.password !== password) {
      return NextResponse.json({ error: "Incorrect passcode." }, { status: 401 });
    }

    await setInsightsSessionCookie();
    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}

export async function DELETE() {
  await clearInsightsSessionCookie();
  return NextResponse.json({ authenticated: false });
}
