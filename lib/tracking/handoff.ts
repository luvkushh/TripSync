/**
 * Builds the configurable external Bucketlistt destination URL.
 *
 * Supports both:
 * - NEXT_PUBLIC_BUCKETLISTT_URL / NEXT_PUBLIC_TEAM_TAG (primary pitch config)
 * - NEXT_PUBLIC_BUCKETLISTT_BASE_URL / NEXT_PUBLIC_BUCKETLISTT_CAMPAIGN_TAG (fallback)
 */

export interface HandoffTarget {
  isConfigured: boolean;
  destinationUrl: string | null;
  campaignTag: string | null;
  displayHost: string | null;
}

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
