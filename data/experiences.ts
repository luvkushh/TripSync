import type { Experience } from "@/types";

/**
 * Curated Bucketlistt India Adventure Catalog for ColdFeet by TripSync.
 * Always consult official live slots, eligibility, and operator terms on Bucketlistt.
 */
export const SAMPLE_EXPERIENCES: Experience[] = [
  {
    id: "rishikesh-bungee",
    name: "Rishikesh 83m Bungee Jumping",
    category: "Heights",
    description:
      "India's iconic 83-meter jump from a cantilevered Himalayan platform in Rishikesh. Pure adrenaline — lock your slot on Bucketlistt with just 10% today.",
    imageUrl: "/images/rishikesh-bungee.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "rishikesh-rafting",
    name: "Rishikesh 16km River Rafting",
    category: "Water",
    description:
      "Classic Shivpuri-to-NIM Beach Ganga rapids run with Grade II–III splashes, cliff-jump stops, and non-stop squad chaos. Beginner & Safe-Mode friendly.",
    imageUrl: "/images/rafting.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "tehri-paragliding-jetski",
    name: "Tehri Lake Paragliding & Jet Ski",
    category: "Air",
    description:
      "Soar over emerald Tehri Dam waters with a licensed pilot, then rip across the lake on a high-speed Jet Ski. Double-thrill Uttarakhand weekend.",
    imageUrl: "/images/tehri-paragliding.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "mussoorie-zipline-skywalk",
    name: "Mussoorie Zipline & Skywalk",
    category: "Heights",
    description:
      "Zip high above misty Himalayan pine valleys and walk the suspended Skywalk in Mussoorie — insane reels without free-fall terror.",
    imageUrl: "/images/mussoorie-zipline.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "jim-corbett-safari",
    name: "Jim Corbett Jungle Safari",
    category: "Wildlife",
    description:
      "Open-top 4x4 Gypsy safari deep into Jim Corbett's sal forests and riverbeds. Zero-height-fear Safe-Mode classic for every friend in the group.",
    imageUrl: "/images/jim-corbett-safari.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "jaipur-hot-air-balloon",
    name: "Jaipur Hot Air Balloon",
    category: "Air",
    description:
      "Drift gently at sunrise above Jaipur's royal forts and Aravalli ridges. Cinematic bucket-list morning with chill vibes and unforgettable views.",
    imageUrl: "/images/jaipur-balloon.jpg",
    sourceLabel: "Bucketlistt India · Check live 10% lock slots on Bucketlistt",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
];

export function getExperienceById(id: string | null | undefined): Experience | undefined {
  if (!id) return undefined;
  return SAMPLE_EXPERIENCES.find((exp) => exp.id === id);
}
