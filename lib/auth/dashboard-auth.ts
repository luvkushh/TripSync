import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "coldfeet_insights_session";

function getSecret(): string {
  return (
    process.env.INSIGHTS_SESSION_SECRET?.trim() ||
    "cold-feet-local-dev-signing-secret-change-in-prod"
  );
}

export function getExpectedPassword(): { password: string; isDefault: boolean } {
  const configured = process.env.INSIGHTS_DASHBOARD_PASSWORD?.trim();
  if (configured) return { password: configured, isDefault: false };
  return { password: "coldfeet-insights-local", isDefault: true };
}

function signToken(payload: string): string {
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function isInsightsAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyToken(store.get(COOKIE_NAME)?.value);
}

export async function setInsightsSessionCookie(): Promise<void> {
  const store = await cookies();
  const token = signToken(`ok:${Date.now()}`);
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearInsightsSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
