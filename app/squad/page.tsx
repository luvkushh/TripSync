import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { SquadEntryView } from "@/components/squad/SquadEntryView";

export default async function SquadPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string; code?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader showSquadCta={false} />
      <SquadEntryView
        initialCode={params.code ?? ""}
        initialTripName={params.trip ? `${params.trip} Crew 🔥` : ""}
      />
      <AppFooter />
    </div>
  );
}
