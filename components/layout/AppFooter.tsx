import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#070B14] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <BrandMark inverted />
            <p className="text-sm text-white/65 leading-relaxed max-w-md">
              Built for friend groups who talk about adventures for months and never lock a date.
              Match Bucketlistt experiences, align on budget privately, surface fears anonymously,
              and walk out with a real plan.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8FF00]">
              Think it · Check it · Decide it
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-widest text-white/45">
              Product
            </p>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/#adventures" className="hover:text-[#C8FF00] transition-colors">
                  Explore India Adventures
                </Link>
              </li>
              <li>
                <Link href="/squad" className="hover:text-[#C8FF00] transition-colors">
                  Create Private Squad Room
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#C8FF00] transition-colors">
                  How Squad Sync Works
                </Link>
              </li>
              <li>
                <Link href="/#why-cold-feet" className="hover:text-[#C8FF00] transition-colors">
                  Why Group Plans Stall
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-widest text-white/45">
              Transparency &amp; Official Info
            </p>
            <p className="text-xs text-white/60 leading-relaxed">
              TripSync is an independent customer decision companion—not a booking engine or safety
              certifier. Live slots, medical/age eligibility, and operator safety documentation are
              always confirmed directly on Bucketlistt.
            </p>
            <Link
              href="/squad"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8FF00] hover:underline pt-1"
            >
              <span>Launch a 5-second Squad Room</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/45">
          <p>© {new Date().getFullYear()} TripSync · ColdFeet Adventure Decision Companion</p>
          <p>No signup required · Privacy-first squad rooms · Strictly adventures</p>
        </div>
      </div>
    </footer>
  );
}
