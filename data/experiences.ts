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
      "India's famous 83-meter bungee jump in Rishikesh. Book on Bucketlistt with just 10% today.",
    imageUrl: "/images/rishikesh-bungee.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "rishikesh-rafting",
    name: "Rishikesh 16km River Rafting",
    category: "Water",
    description:
      "Classic Shivpuri to NIM Beach Ganga rafting with fun rapids and cliff-jump stops. Beginner friendly.",
    imageUrl: "/images/rafting.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "tehri-paragliding-jetski",
    name: "Tehri Lake Paragliding & Jet Ski",
    category: "Air",
    description:
      "Fly over Tehri Lake with a licensed pilot, then ride a fast Jet Ski. Fun Uttarakhand weekend combo.",
    imageUrl: "/images/tehri-paragliding.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "mussoorie-zipline-skywalk",
    name: "Mussoorie Zipline & Skywalk",
    category: "Heights",
    description:
      "Zip over pine valleys and walk the suspended Skywalk in Mussoorie. Great views without a free-fall jump.",
    imageUrl: "/images/mussoorie-zipline.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "jim-corbett-safari",
    name: "Jim Corbett Jungle Safari",
    category: "Wildlife",
    description:
      "Open 4x4 Gypsy safari inside Jim Corbett forests. Beginner friendly with no heights — great for everyone.",
    imageUrl: "/images/jim-corbett-safari.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
  {
    id: "jaipur-hot-air-balloon",
    name: "Jaipur Hot Air Balloon",
    category: "Air",
    description:
      "Float gently at sunrise above Jaipur's forts and hills. Peaceful morning trip with great views.",
    imageUrl: "/images/jaipur-balloon.jpg",
    sourceLabel: "Bucketlistt India · Book with 10% today",
    sourceUrl: null,
    verifiedAt: "2026-12-12",
    isSampleData: false,
  },
];

export function getExperienceById(id: string | null | undefined): Experience | undefined {
  if (!id) return undefined;
  return SAMPLE_EXPERIENCES.find((exp) => exp.id === id);
}
