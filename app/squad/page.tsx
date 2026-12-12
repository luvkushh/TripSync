import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { SquadEntryView } from "@/components/squad/SquadEntryView";

export default function SquadPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader showSquadCta={false} />
      <SquadEntryView />
      <AppFooter />
    </div>
  );
}
