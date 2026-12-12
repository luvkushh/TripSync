"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Camera,
  Database,
  ExternalLink,
  Gamepad2,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Share2,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { DashboardDateRange, DashboardMetrics } from "@/types";

const DATE_RANGES: { id: DashboardDateRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "all", label: "All Time" },
];

const HESITATION_BAR_COLORS: Record<string, string> = {
  Budget: "#F24822",
  Fear: "#0B1020",
  Dates: "#38BDF8",
};

export function InsightsDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultLocalPassword, setUsingDefaultLocalPassword] = useState(false);

  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [dateRange, setDateRange] = useState<DashboardDateRange>("30d");
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async (range: DashboardDateRange) => {
    setLoadingMetrics(true);
    setMetricsError(null);
    try {
      const res = await fetch(`/api/insights?range=${encodeURIComponent(range)}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load insights");
      setMetrics(data as DashboardMetrics);
    } catch (err) {
      setMetricsError(err instanceof Error ? err.message : "Could not load analytics.");
    } finally {
      setLoadingMetrics(false);
    }
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/insights/auth", { cache: "no-store" });
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        setUsingDefaultLocalPassword(Boolean(data.usingDefaultLocalPassword));
      } catch {
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    }
    void checkAuth();
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchMetrics(dateRange);
    }
  }, [authenticated, dateRange, fetchMetrics]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/insights/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid passcode");
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid passcode");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/insights/auth", { method: "DELETE" });
    setAuthenticated(false);
    setMetrics(null);
  };

  if (!authChecked) {
    return (
      <main className="flex-1 flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#0B1020]" />
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex-1 mx-auto w-full max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-[28px] border-2 border-[#0B1020] bg-white p-7 space-y-6 shadow-[0_10px_0_rgba(11,16,32,0.12)]">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] border border-[#E6E1D6] px-3 py-1 font-mono text-[10px] font-extrabold uppercase text-[#0B1020]">
              <Lock className="h-3 w-3 text-[#F24822]" />
              Private Route · Internal Only
            </span>
            <h1 className="font-display text-2xl font-extrabold text-[#0B1020]">
              TripSync × Bucketlistt Insights
            </h1>
            <p className="text-xs text-[#525B6D] leading-relaxed">
              Sign in with the team passcode to view real anonymous funnel events. Numbers are never
              fabricated.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter team passcode"
              required
              className="w-full rounded-2xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-4 py-3 text-sm font-bold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
            />
            {authError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authSubmitting}
              className="btn-tactile-navy w-full h-12 rounded-2xl bg-[#0B1020] text-sm font-extrabold text-[#C8FF00] cursor-pointer"
            >
              {authSubmitting ? "Verifying..." : "Unlock Private Insights"}
            </button>
          </form>

          {usingDefaultLocalPassword && (
            <p className="rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] p-3 text-[11px] text-[#525B6D]">
              Local dev passcode:{" "}
              <code className="font-mono font-bold text-[#0B1020]">coldfeet-insights-local</code>
            </p>
          )}
        </div>
      </main>
    );
  }

  const sp = metrics?.squadPitch;
  const totalPulse = (sp?.bookingIntentYes ?? 0) + (sp?.bookingIntentThinking ?? 0);
  const totalBefore = (sp?.beforeReadyCount ?? 0) + (sp?.beforeColdFeetCount ?? 0);
  const hasZeroActivity =
    sp &&
    sp.roomsCreated === 0 &&
    sp.friendsJoined === 0 &&
    sp.gamesCompleted === 0 &&
    sp.budgetsRevealed === 0 &&
    sp.boardingPassesShared === 0 &&
    sp.bucketlisttClicks === 0 &&
    (metrics?.engagement.uniqueSessions ?? 0) === 0;

  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0B1020] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C8FF00]">
              Private Analytics · Real Anonymous Events Only
            </span>
            {metrics && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E6E1D6] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0B1020]">
                <Database className="h-3 w-3 text-[#F24822]" />
                {metrics.storageMode === "supabase"
                  ? "Supabase Live"
                  : metrics.storageMode === "blob"
                    ? "Vercel Blob Live (Mumbai)"
                    : "Local JSON Store"}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1020]">
            TripSync Conversion &amp; Hesitation Intelligence
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchMetrics(dateRange)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-white px-3.5 py-2 text-xs font-bold text-[#0B1020] hover:border-[#0B1020] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingMetrics ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#525B6D] hover:bg-[#F0EDE5] hover:text-[#0B1020] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#E6E1D6] py-3">
        <div className="flex items-center gap-1.5">
          {DATE_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDateRange(r.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer transition-colors ${
                dateRange === r.id
                  ? "bg-[#0B1020] text-[#C8FF00]"
                  : "text-[#525B6D] hover:bg-white hover:text-[#0B1020]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        {metrics && (
          <span className="font-mono text-[11px] text-[#525B6D]">
            Updated {new Date(metrics.generatedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {metricsError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold text-rose-800">
          {metricsError}
        </div>
      )}

      {loadingMetrics && !metrics ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#0B1020]" />
        </div>
      ) : metrics && sp ? (
        <>
          {hasZeroActivity && (
            <div className="rounded-3xl border-2 border-dashed border-[#D5D0C3] bg-white p-8 text-center space-y-3">
              <Inbox className="h-8 w-8 mx-auto text-[#525B6D]" />
              <h2 className="font-display text-xl font-extrabold text-[#0B1020]">
                No recorded events in this window yet
              </h2>
              <p className="text-xs text-[#525B6D] max-w-md mx-auto">
                TripSync strictly tracks real anonymous user actions and never fabricates metrics.
                Create a Squad Room or play Test Your Nerve to see live metrics populate.
              </p>
              <Link
                href="/squad"
                className="btn-tactile-coral inline-flex h-11 items-center gap-2 rounded-xl bg-[#F24822] px-5 text-xs font-extrabold text-white"
              >
                <span>Open a Squad Room →</span>
              </Link>
            </div>
          )}

          {/* 6 Core Tracked Funnel Events */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <KpiCard label="Rooms Created" value={sp.roomsCreated} code="room_created" icon={Users} />
            <KpiCard label="Friends Joined" value={sp.friendsJoined} code="friend_joined" icon={UserPlus} />
            <KpiCard label="Games Completed" value={sp.gamesCompleted} code="game_completed" icon={Gamepad2} />
            <KpiCard label="Budgets Revealed" value={sp.budgetsRevealed} code="budget_revealed" icon={Wallet} />
            <KpiCard label="Passes Shared" value={sp.boardingPassesShared} code="boarding_pass_shared" icon={Share2} />
            <KpiCard
              label="Bucketlistt Clicks"
              value={sp.bucketlisttClicks}
              code="bucketlistt_click"
              icon={ExternalLink}
              accent
            />
          </section>

          <section className="grid gap-6 lg:grid-cols-12">
            {/* Hesitation Breakdown */}
            <div className="lg:col-span-7 rounded-3xl border-2 border-[#E6E1D6] bg-white p-6 space-y-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525B6D]">
                  REAL HESITATION SIGNALS · BUDGET / FEAR / DATES
                </p>
                <h2 className="font-display text-xl font-extrabold text-[#0B1020] mt-0.5">
                  Top Blocker:{" "}
                  <span className="text-[#F24822]">
                    {sp.topHesitationReason ?? "Awaiting responses"}
                  </span>
                </h2>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sp.hesitationReasons} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ECE9E2" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#525B6D" }} />
                    <YAxis
                      type="category"
                      dataKey="reason"
                      width={70}
                      tick={{ fontSize: 12, fill: "#0B1020", fontWeight: 700 }}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val} signals`, "Count"]}
                      contentStyle={{ borderRadius: "12px", border: "1px solid #E6E1D6", fontSize: "12px" }}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={28}>
                      {sp.hesitationReasons.map((entry) => (
                        <Cell
                          key={entry.reason}
                          fill={HESITATION_BAR_COLORS[entry.reason] ?? "#0B1020"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#F0EDE5]">
                {sp.hesitationReasons.map((r) => (
                  <div key={r.reason} className="rounded-2xl bg-[#FAF9F6] p-3 text-center">
                    <p className="text-xs font-extrabold text-[#0B1020]">{r.reason}</p>
                    <p className="font-mono text-lg font-extrabold text-[#F24822] mt-0.5">
                      {r.count} <span className="text-xs text-[#525B6D]">({r.percentage}%)</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Real Before -> After Booking Intent Lift + Community Engagement */}
            <div className="lg:col-span-5 rounded-3xl border-2 border-[#0B1020] bg-[#0B1020] p-6 text-white flex flex-col justify-between space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C8FF00]">
                  <Sparkles className="h-3 w-3" />
                  BEFORE → AFTER INTENT LIFT
                </span>
                <h2 className="font-display text-2xl font-extrabold mt-2.5">
                  Ready to Lock 10% Slot
                </h2>
                <p className="text-xs text-white/70 mt-1">
                  Real starting mood vs post-game Boarding Pass micro-pulse.
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.07] border border-white/15 p-5 text-center space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#C8FF00]">
                  BEFORE → AFTER
                </p>
                <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#C8FF00]">
                  {totalBefore > 0 ? `${sp.beforeReadyRate}%` : "—"}
                  <span className="text-white/40 mx-2 text-2xl">→</span>
                  {totalPulse > 0 ? `${sp.bookingIntentYesRate}%` : "—"}
                </p>
                <p className="text-xs text-white/75">
                  {totalPulse > 0
                    ? `${sp.bookingIntentYes} Yes vs ${sp.bookingIntentThinking} Still thinking`
                    : "Awaiting post-game pulses"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-[#C8FF00]/15 border border-[#C8FF00]/30 p-3">
                  <p className="text-xs font-bold text-[#C8FF00] flex items-center justify-center gap-1">
                    <Camera className="h-3.5 w-3.5" /> Photos Dropped
                  </p>
                  <p className="font-mono text-2xl font-extrabold mt-1">{sp.photosDropped}</p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                  <p className="text-xs font-bold text-white/80">Steal Trip Clicks</p>
                  <p className="font-mono text-2xl font-extrabold mt-1">{sp.stealTripClicks}</p>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}

function KpiCard({
  label,
  value,
  code,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  code: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl border-2 p-5 space-y-2.5 ${
        accent
          ? "border-[#F24822] bg-[#F24822] text-white"
          : "border-[#E6E1D6] bg-white text-[#0B1020]"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold ${accent ? "text-white/90" : "text-[#525B6D]"}`}>
          {label}
        </span>
        <Icon className={`h-4 w-4 ${accent ? "text-[#C8FF00]" : "text-[#0B1020]"}`} />
      </div>
      <p className="font-display text-3xl font-extrabold">{value}</p>
      <p className={`font-mono text-[10px] ${accent ? "text-white/80" : "text-[#525B6D]"}`}>
        {code}
      </p>
    </div>
  );
}
