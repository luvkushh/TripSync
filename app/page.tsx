import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { LandingHero } from "@/components/landing/LandingHero";

export default function HomePage() {
  return (
    <>
      <AppHeader dark />
      <LandingHero />
      <AppFooter />
    </>
  );
}
