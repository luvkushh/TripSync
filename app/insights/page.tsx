import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { InsightsDashboard } from "@/components/dashboard/InsightsDashboard";

export default function InsightsPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader stepIndicator="Private Insights" />
      <InsightsDashboard />
      <AppFooter />
    </div>
  );
}
