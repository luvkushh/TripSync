import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { LandingHero } from "@/components/landing/LandingHero";

export default function HomePage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader dark />
      <LandingHero />
      <AppFooter />
    </div>
  );
}
