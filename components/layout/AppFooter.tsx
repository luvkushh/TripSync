import Link from "next/link";
import { ArrowRight, Compass, Flame, ShieldCheck, Users } from "lucide-react";
import { BrandMark } from "./BrandMark";

const DESTINATIONS = [
  "Rishikesh 83m Bungee",
  "Rishikesh 16km Rafting",
  "Tehri Paragliding & Jet Ski",
  "Mussoorie Zipline & Skywalk",
  "Jim Corbett Jungle Safari",
  "Jaipur Hot Air Balloon",
];

export function AppFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10 bg-[#070B14] text-white">
      {/* Subtle dark architectural grid & ambient lime/coral glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dark-grid opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full bg-[#C8FF00]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-[#FF4D2A]/12 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        {/* Top Action Strip */}
        <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00]/15 border border-[#C8FF00]/35 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00]">
              <Flame className="h-3 w-3" />
              Built for Bucketlistt India · Pay 10% Today
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Stop saying &ldquo;kal dekhte hain.&rdquo; Lock your next squad trip in 60s.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/squad"
              className="btn-tactile-coral inline-flex h-11 items-center gap-2 rounded-xl bg-[#F24822] px-5 text-xs font-extrabold text-white hover:bg-[#DC3B17]"
            >
              <Users className="h-4 w-4" />
              <span>Start Squad Room</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/experience"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-bold text-white hover:bg-white/12 transition-colors"
            >
              <Compass className="h-4 w-4 text-[#C8FF00]" />
              <span>45s Solo Check</span>
            </Link>
          </div>
        </div>

        {/* Main 3-Column Footer Grid */}
        <div className="mt-10 grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <BrandMark inverted />
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#C8FF00]">
              Think it. Check it. Decide it.
            </p>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed max-w-sm">
              TripSync turns dead WhatsApp trip chats into fast, zero-signup group decisions —
              built to help friend squads lock real Bucketlistt India adventures with 10% today.
            </p>
          </div>

          {/* Product Navigation */}
          <div className="md:col-span-3 space-y-3.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-white/45">
              Product
            </p>
            <ul className="space-y-2.5 text-sm font-semibold text-white/80">
              <li>
                <Link href="/squad" className="hover:text-[#C8FF00] transition-colors">
                  5-Sec Squad Room
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-[#C8FF00] transition-colors">
                  Thrill Wall
                </Link>
              </li>
              <li>
                <Link href="/experience" className="hover:text-[#C8FF00] transition-colors">
                  45s Solo Trip Check
                </Link>
              </li>
              <li>
                <Link href="/insights" className="hover:text-[#C8FF00] transition-colors font-mono text-xs text-white/60">
                  Internal Insights →
                </Link>
              </li>
            </ul>
          </div>

          {/* Curated India Adventures */}
          <div className="md:col-span-4 space-y-3.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-white/45">
              Featured Bucketlistt Adventures
            </p>
            <div className="flex flex-wrap gap-2">
              {DESTINATIONS.map((dest) => (
                <Link
                  key={dest}
                  href="/squad"
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:border-[#C8FF00]/50 hover:text-[#C8FF00] transition-colors"
                >
                  {dest}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Eligibility Strip */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-white/65">
            © {new Date().getFullYear()} TripSync · Built for Bucketlistt India
          </p>
          <p className="inline-flex items-center gap-1.5 leading-relaxed">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8FF00] shrink-0" />
            <span>
              Always check live 10% slot pricing, age eligibility, and official operator rules directly on Bucketlistt.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
