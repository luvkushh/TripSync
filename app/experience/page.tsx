import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { SoloColdFeetFlow } from "@/components/solo/SoloColdFeetFlow";

export default function ExperienceSoloCheckPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader stepIndicator="30s Test Your Nerve" />
      <SoloColdFeetFlow />
      <AppFooter />
    </div>
  );
}
