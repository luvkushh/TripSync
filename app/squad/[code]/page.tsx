import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { SquadRoomShell } from "@/components/squad/SquadRoomShell";

export default async function SquadRoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader showSquadCta={false} stepIndicator={`Squad Room · ${code.toUpperCase()}`} />
      <SquadRoomShell code={code} />
      <AppFooter />
    </div>
  );
}
