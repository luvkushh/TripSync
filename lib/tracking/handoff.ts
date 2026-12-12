/**
 * Builds deep-linked configurable Bucketlistt destination URLs per India adventure.
 *
 * Uses NEXT_PUBLIC_BUCKETLISTT_URL + NEXT_PUBLIC_TEAM_TAG (with legacy fallbacks).
 */

export interface HandoffTarget {
  isConfigured: boolean;
  destinationUrl: string | null;
  campaignTag: string | null;
  displayHost: string | null;
}

const EXPERIENCE_SEARCH_TERMS: Record<string, string> = {
  "rishikesh-bungee": "rishikesh bungee jumping",
  "rishikesh-rafting": "rishikesh river rafting",
  "tehri-paragliding-jetski": "tehri lake paragliding jet ski",
  "mussoorie-zipline-skywalk": "mussoorie zipline skywalk",
  "jim-corbett-safari": "jim corbett jungle safari",
  "jaipur-hot-air-balloon": "jaipur hot air balloon",
};

export function buildBucketlisttHandoffTarget(
  experienceId?: string,
  source = "coldfeet_boarding_pass"
): HandoffTarget {
  const rawBase =
    process.env.NEXT_PUBLIC_BUCKETLISTT_URL?.trim() ||
    process.env.NEXT_PUBLIC_BUCKETLISTT_BASE_URL?.trim() ||
    process.env.BUCKETLISTT_BASE_URL?.trim() ||
    "https://www.bucketlistt.com";

  const rawTeamTag =
    process.env.NEXT_PUBLIC_TEAM_TAG?.trim() ||
    process.env.NEXT_PUBLIC_BUCKETLISTT_CAMPAIGN_TAG?.trim() ||
    process.env.BUCKETLISTT_CAMPAIGN_TAG?.trim() ||
    "";

  try {
    const url = new URL(rawBase);
    url.searchParams.set("utm_source", "coldfeet_tripsync");
    url.searchParams.set("utm_medium", source);

    if (rawTeamTag) {
      url.searchParams.set("team", rawTeamTag);
      url.searchParams.set("utm_campaign", rawTeamTag);
    }
    if (experienceId) {
      url.searchParams.set("experience_ref", experienceId);
      const q = EXPERIENCE_SEARCH_TERMS[experienceId];
      if (q) {
        url.searchParams.set("activity", q);
      }
    }

    return {
      isConfigured: true,
      destinationUrl: url.toString(),
      campaignTag: rawTeamTag || null,
      displayHost: url.host,
    };
  } catch {
    return {
      isConfigured: false,
      destinationUrl: null,
      campaignTag: rawTeamTag || null,
      displayHost: null,
    };
  }
}
