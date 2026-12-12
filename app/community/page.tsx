import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { CommunityThrillWall } from "@/components/community/CommunityThrillWall";

export default function CommunityPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader stepIndicator="Trip Photos Wall" />
      <CommunityThrillWall />
      <AppFooter />
    </div>
  );
}
