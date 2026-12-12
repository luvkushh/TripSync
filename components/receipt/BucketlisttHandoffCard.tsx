"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/client";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";

interface BucketlisttHandoffCardProps {
  sessionId: string | null;
  experienceId: string;
  experienceName: string;
}

export function BucketlisttHandoffCard({
  sessionId,
  experienceId,
  experienceName,
}: BucketlisttHandoffCardProps) {
  const [ageStatus, setAgeStatus] = useState<"unset" | "adult" | "under_18">("unset");
  const [acknowledgesDisclaimer, setAcknowledgesDisclaimer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [handoffMessage, setHandoffMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handoffTarget = buildBucketlisttHandoffTarget(experienceId);

  const handleSelectAge = (status: "adult" | "under_18") => {
    setAgeStatus(status);
    setError(null);
    setHandoffMessage(null);

    if (status === "under_18") {
      setAcknowledgesDisclaimer(false);
      void trackEvent("outbound_handoff_attempted", {
        sessionId,
        properties: {
          experience_id: experienceId,
          eligible: false,
          reason: "under_18_gate",
        },
      });
    }
  };

  const handleOutboundClick = async () => {
    if (ageStatus !== "adult" || !acknowledgesDisclaimer) return;
    if (!handoffTarget.isConfigured || !handoffTarget.destinationUrl) {
      setError(
        "External destination URL is not configured yet. Set NEXT_PUBLIC_BUCKETLISTT_BASE_URL in environment variables."
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    void trackEvent("outbound_handoff_attempted", {
      sessionId,
      properties: {
        experience_id: experienceId,
        eligible: true,
      },
    });

    try {
      let destinationToOpen = handoffTarget.destinationUrl;

      if (sessionId) {
        const res = await fetch("/api/outbound", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            experienceId,
            isAdultConfirmed: true,
            acknowledgesDisclaimer: true,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Eligibility check failed");
        }
        if (data.destinationUrl) {
          destinationToOpen = data.destinationUrl;
        }
      }

      void trackEvent("outbound_handoff_completed", {
        sessionId,
        properties: {
          experience_id: experienceId,
          destination_host: handoffTarget.displayHost,
          campaign_tag: handoffTarget.campaignTag,
        },
      });

      setHandoffMessage(
        "Opening official Bucketlistt information in a new tab. Remember: this handoff is informational and is not a booking."
      );
      window.open(destinationToOpen, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete outbound handoff right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 border-[#0B132B]/15">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="navy" className="font-mono text-[11px] uppercase">
          Official Experience Info · Bucketlistt Handoff
        </Badge>
        <span className="text-xs font-medium text-[#525B6D]">
          External reference only · No booking engine
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
          Consult official details on Bucketlistt
        </h2>
        <p className="text-sm text-[#525B6D] leading-relaxed">
          Cold Feet does not process bookings, take payments, or display live availability. When
          you&apos;re ready to review verified details, eligibility rules, and operator information
          for <strong className="font-semibold text-[#0B132B]">{experienceName}</strong>, you can
          continue to Bucketlistt after completing the eligibility check below.
        </p>
      </div>

      {/* Age & Eligibility Gate */}
      <div className="mt-6 rounded-2xl border border-[#E4E0D6] bg-[#F7F6F2] p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#0B132B] shrink-0 mt-0.5" />
          <div>
            <p className="font-display text-sm font-bold text-[#0B132B]">
              Age &amp; Eligibility Check Required
            </p>
            <p className="text-xs text-[#525B6D] mt-0.5">
              Please confirm your age group before leaving Cold Feet for external experience
              information.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Age confirmation">
          <button
            type="button"
            role="radio"
            aria-checked={ageStatus === "adult"}
            onClick={() => handleSelectAge("adult")}
            className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${
              ageStatus === "adult"
                ? "border-[#0B132B] bg-[#0B132B] text-white"
                : "border-[#DCD8CD] bg-white text-[#0B132B] hover:border-[#0B132B]/40"
            }`}
          >
            <span className="block">I am 18 or older</span>
            <span
              className={`block text-xs font-normal mt-0.5 ${
                ageStatus === "adult" ? "text-white/75" : "text-[#525B6D]"
              }`}
            >
              Eligible to view external adventure listings
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={ageStatus === "under_18"}
            onClick={() => handleSelectAge("under_18")}
            className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${
              ageStatus === "under_18"
                ? "border-[#92400E] bg-[#FEF3C7] text-[#92400E]"
                : "border-[#DCD8CD] bg-white text-[#0B132B] hover:border-[#0B132B]/40"
            }`}
          >
            <span className="block">I am under 18</span>
            <span
              className={`block text-xs font-normal mt-0.5 ${
                ageStatus === "under_18" ? "text-[#92400E]/85" : "text-[#525B6D]"
              }`}
            >
              Parent or legal guardian involvement required
            </span>
          </button>
        </div>

        {/* Under-18 Block Message */}
        {ageStatus === "under_18" && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 text-xs sm:text-sm text-[#78350F]"
          >
            <ShieldAlert className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="font-bold text-[#78350F]">
                External adventure handoff is unavailable for users under 18
              </p>
              <p className="leading-relaxed">
                Cold Feet does not direct users under 18 into adventure participation or booking
                flows. Many adventure experiences carry strict minimum age rules and require a
                parent or legal guardian to review official requirements and provide consent. Please
                involve a parent or legal guardian to review official operator guidelines together.
              </p>
            </div>
          </div>
        )}

        {/* Adult Disclaimer Acknowledgment & CTA */}
        {ageStatus === "adult" && (
          <div className="space-y-4 pt-1">
            <label className="flex items-start gap-3 rounded-2xl border border-[#E4E0D6] bg-white p-4 text-xs sm:text-sm text-[#181D27] cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledgesDisclaimer}
                onChange={(e) => setAcknowledgesDisclaimer(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#0B132B] accent-[#0B132B]"
              />
              <span className="leading-relaxed">
                I understand that Cold Feet is an informational decision tool only, and that
                official operator eligibility, safety, and participation requirements on Bucketlistt
                apply.
              </span>
            </label>

            {!handoffTarget.isConfigured && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  External destination URL is not configured. Set{" "}
                  <code className="font-mono font-semibold">NEXT_PUBLIC_BUCKETLISTT_BASE_URL</code>{" "}
                  in your environment variables to enable the handoff.
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={
                  !acknowledgesDisclaimer || !handoffTarget.isConfigured || submitting
                }
                onClick={handleOutboundClick}
                className="w-full sm:w-auto px-4 sm:px-6 text-sm sm:text-base whitespace-normal text-center h-auto min-h-12 py-3"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#C6F632]" />
                    <span>Preparing handoff...</span>
                  </>
                ) : (
                  <>
                    <span>Consult Official Info on Bucketlistt</span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#C6F632]" />
                  </>
                )}
              </Button>

              {handoffTarget.displayHost && (
                <span className="font-mono text-[11px] text-[#525B6D]">
                  Destination: {handoffTarget.displayHost}
                  {handoffTarget.campaignTag ? ` · tag: ${handoffTarget.campaignTag}` : ""}
                </span>
              )}
            </div>
          </div>
        )}

        {handoffMessage && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{handoffMessage}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
          >
            {error}
          </div>
        )}
      </div>
    </Card>
  );
}
