import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[#E6E1D6] bg-[#FAF9F6]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <BrandMark showTagline />
          <p className="text-[11px] text-[#525B6D] max-w-xl leading-relaxed">
            TripSync · Built for Bucketlistt. Always check live 10% slot pricing,
            eligibility, and operator guidelines directly on Bucketlistt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#525B6D] shrink-0">
          <Link href="/squad" className="text-[#0B1020] hover:underline">
            Squad Room
          </Link>
          <Link href="/community" className="hover:text-[#0B1020] transition-colors">
            Thrill Wall
          </Link>
          <Link href="/experience" className="hover:text-[#0B1020] transition-colors">
            30s Nerve Test
          </Link>
          <Link
            href="/insights"
            className="text-[#525B6D]/60 hover:text-[#0B1020] transition-colors font-mono text-[11px]"
          >
            Internal Insights
          </Link>
        </div>
      </div>
    </footer>
  );
}
