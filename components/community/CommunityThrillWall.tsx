"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  ExternalLink,
  Flame,
  ImagePlus,
  Loader2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import { buildBucketlisttHandoffTarget } from "@/lib/tracking/handoff";
import type { CommunityPhotoPost } from "@/types/community";
import { ConfettiBurst } from "@/components/squad/ConfettiBurst";

const CITY_FILTERS = [
  { id: "all", label: "All India" },
  { id: "rishikesh", label: "Rishikesh" },
  { id: "tehri", label: "Tehri Lake" },
  { id: "mussoorie", label: "Mussoorie" },
  { id: "corbett", label: "Jim Corbett" },
  { id: "jaipur", label: "Jaipur" },
];

async function compressUpload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

export function CommunityThrillWall() {
  const router = useRouter();
  const [posts, setPosts] = useState<CommunityPhotoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCity, setActiveCity] = useState("all");
  const [showDropModal, setShowDropModal] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  // Upload form state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [squadName, setSquadName] = useState("");
  const [experienceId, setExperienceId] = useState(SAMPLE_EXPERIENCES[0].id);
  const [caption, setCaption] = useState("");
  const [fearScore, setFearScore] = useState(7);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/community", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const filteredPosts =
    activeCity === "all"
      ? posts
      : posts.filter(
          (p) =>
            p.experienceName.toLowerCase().includes(activeCity) ||
            p.locationLabel.toLowerCase().includes(activeCity)
        );

  const handleReact = async (postId: string, reaction: "fire" | "laugh" | "send") => {
    sfx.pop();
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, reactions: { ...p.reactions, [reaction]: p.reactions[reaction] + 1 } }
          : p
      )
    );
    await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "react", postId, reaction }),
    });
  };

  const handleStealTrip = (post: CommunityPhotoPost) => {
    sfx.pop();
    void trackEvent("steal_trip_clicked", {
      properties: { experience_id: post.experienceId, post_id: post.id },
    });
    router.push(`/squad?trip=${encodeURIComponent(post.experienceName)}`);
  };

  const handleBucketlisttClick = async (post: CommunityPhotoPost) => {
    sfx.win();
    const handoff = buildBucketlisttHandoffTarget(post.experienceId, "thrill_wall_community");
    await trackEvent("bucketlistt_click", {
      properties: {
        source: "thrill_wall_community",
        experience_id: post.experienceId,
        experience_name: post.experienceName,
        team_tag: handoff.campaignTag,
      },
    });
    if (handoff.destinationUrl) {
      window.open(handoff.destinationUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    try {
      const compressed = await compressUpload(file);
      setPreviewUrl(compressed);
      sfx.pop();
    } catch {
      setFormError("Please pick a valid JPG/PNG image.");
    }
  };

  const handleSubmitPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setFormError("Pick a trip photo first!");
      return;
    }
    if (!authorName.trim() || !caption.trim()) {
      setFormError("Add your name and a short caption!");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const exp =
        SAMPLE_EXPERIENCES.find((item) => item.id === experienceId) ?? SAMPLE_EXPERIENCES[0];
      const meta = ADVENTURE_PLAY_META[exp.id];

      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          roomCode: null,
          isPublic: true,
          squadName: squadName.trim() || `${authorName.trim()}'s Squad`,
          authorName: authorName.trim(),
          authorAvatar: meta?.emoji ?? "🦊",
          experienceId: exp.id,
          experienceName: exp.name,
          locationLabel: meta?.locationVibe ?? "Bucketlistt India",
          imageUrl: previewUrl,
          caption: caption.trim(),
          roastTag: fearScore >= 7 ? "🔥 Certified Ride-or-Die" : "🛡️ Safe-Mode Legend",
          fearScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setPosts((prev) => [data.post, ...prev]);
      setShowDropModal(false);
      setPreviewUrl(null);
      setCaption("");
      setSquadName("");
      sfx.win();
      setConfettiKey((k) => k + 1);
      void trackEvent("photo_dropped", {
        properties: { source: "thrill_wall_public", experience_id: exp.id, is_public: true },
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 w-full overflow-x-clip bg-adventure-dots py-6 sm:py-10 px-4 sm:px-6">
      <ConfettiBurst triggerKey={confettiKey} />

      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Community Hero Strip */}
        <div className="rounded-[30px] border-2 border-[#0B1020] bg-[#0B1020] p-6 sm:p-8 text-white shadow-[0_10px_0_rgba(11,16,32,0.14)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
              📸 TRIPSYNC COMMUNITY · THRILL WALL
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Real trip dumps. Real fear scores. Zero stock vibes.
            </h1>
            <p className="text-sm text-white/75 leading-relaxed">
              Browse squad memories from Rishikesh, Tehri, Mussoorie, Jim Corbett &amp; Jaipur —
              steal any trip for your own squad in 1 tap!
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.pop();
              setShowDropModal(true);
            }}
            className="btn-tactile-coral shrink-0 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-6 text-sm sm:text-base font-extrabold text-white cursor-pointer"
          >
            <Camera className="h-5 w-5 text-[#C8FF00]" />
            <span>Drop Your Trip Photo</span>
          </button>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CITY_FILTERS.map((city) => {
            const active = activeCity === city.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  sfx.pop();
                  setActiveCity(city.id);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition-all cursor-pointer border-2 ${
                  active
                    ? "bg-[#0B1020] border-[#0B1020] text-[#C8FF00]"
                    : "bg-white border-[#E6E1D6] text-[#525B6D] hover:border-[#0B1020] hover:text-[#0B1020]"
                }`}
              >
                {city.label}
              </button>
            );
          })}
        </div>

        {/* Community Photo Feed Grid */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#0B1020]" />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="overflow-hidden rounded-[28px] border-2 border-[#0B1020] bg-white shadow-[0_8px_0_rgba(11,16,32,0.08)] flex flex-col"
              >
                {/* Photo Header with dark bottom gradient */}
                <div className="relative h-60 w-full bg-[#0B1020] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/35 to-[#0B1020]/10" />

                  <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded-full bg-[#0B1020]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-extrabold text-[#C8FF00] border border-white/15">
                      {post.roastTag}
                    </span>
                    <span className="rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0B1020]">
                      Fear {post.fearScore}/10
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF00] truncate">
                      {post.locationLabel}
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-white leading-snug line-clamp-1">
                      {post.experienceName}
                    </h2>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#0B1020] truncate">
                        {post.authorAvatar} {post.authorName} ·{" "}
                        <span className="font-semibold text-[#525B6D]">{post.squadName}</span>
                      </span>
                      {post.isShowcase && (
                        <span className="shrink-0 rounded-md bg-[#FAF9F6] border border-[#E6E1D6] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#525B6D]">
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#121726] leading-snug">
                      &ldquo;{post.caption}&rdquo;
                    </p>
                  </div>

                  <div className="space-y-3">
                    {/* Reactions */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleReact(post.id, "fire")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] active:scale-95 transition-all cursor-pointer"
                      >
                        <Flame className="h-3.5 w-3.5 text-[#F24822]" />
                        <span>{post.reactions.fire}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReact(post.id, "laugh")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] active:scale-95 transition-all cursor-pointer"
                      >
                        <span>😂</span>
                        <span>{post.reactions.laugh}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReact(post.id, "send")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] active:scale-95 transition-all cursor-pointer"
                      >
                        <span>🪂</span>
                        <span>{post.reactions.send}</span>
                      </button>
                    </div>

                    {/* Viral Action Row: Steal This Trip + 10% Bucketlistt Slot */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6E1D6]">
                      <button
                        type="button"
                        onClick={() => handleStealTrip(post)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B1020] px-3 text-xs font-extrabold text-[#C8FF00] hover:bg-[#16203A] cursor-pointer"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>Steal Trip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleBucketlisttClick(post)}
                        className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-[#F24822] px-3 text-xs font-extrabold text-white hover:bg-[#DC3B17] cursor-pointer"
                      >
                        <span>10% Slot</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Drop Your Trip Photo Modal */}
      <AnimatePresence>
        {showDropModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1020]/70 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-[28px] border-2 border-[#0B1020] bg-white p-5 sm:p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-extrabold text-[#0B1020] flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#F24822]" />
                  <span>Drop on Thrill Wall</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowDropModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF9F6] text-[#0B1020] hover:bg-[#F0EDE5] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitPhoto} className="space-y-3.5">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFilePick}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="relative h-44 w-full overflow-hidden rounded-2xl border-2 border-[#0B1020]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="absolute bottom-2 right-2 rounded-lg bg-[#0B1020]/85 px-2.5 py-1 text-[11px] font-bold text-[#C8FF00] cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full rounded-2xl border-2 border-dashed border-[#0B1020]/30 bg-[#FAF9F6] hover:border-[#F24822] py-7 flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="h-7 w-7 text-[#F24822]" />
                    <span className="text-xs font-extrabold text-[#0B1020]">
                      Tap to upload your trip photo
                    </span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name *"
                    maxLength={24}
                    className="rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3 py-2.5 text-sm font-bold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={squadName}
                    onChange={(e) => setSquadName(e.target.value)}
                    placeholder="Squad name"
                    maxLength={36}
                    className="rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3 py-2.5 text-sm font-bold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  value={experienceId}
                  onChange={(e) => setExperienceId(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3 py-2.5 text-xs font-bold text-[#0B1020] focus:border-[#0B1020] focus:outline-none"
                >
                  {SAMPLE_EXPERIENCES.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={140}
                  placeholder="Short funny caption (e.g. 'Screamed louder than the rapid!')"
                  className="w-full rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
                />

                <div>
                  <label className="block text-xs font-extrabold text-[#0B1020] mb-1">
                    Honest Fear Rating: {fearScore}/10
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={fearScore}
                    onChange={(e) => setFearScore(Number(e.target.value))}
                    className="w-full accent-[#F24822] cursor-pointer"
                  />
                </div>

                {formError && <p className="text-xs font-bold text-rose-600">{formError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-tactile-coral w-full h-12 rounded-2xl bg-[#F24822] text-sm font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Posting..." : "Post to Thrill Wall 📸"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
