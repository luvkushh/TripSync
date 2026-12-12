"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  Flame,
  Globe2,
  ImagePlus,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import { ADVENTURE_PLAY_META, TRIP_BINGO_PROMPTS } from "@/data/squadGames";
import { trackEvent } from "@/lib/analytics/client";
import { sfx } from "@/lib/sound/sfx";
import type { CommunityPhotoPost } from "@/types/community";
import type { ComputedSquadSummary, SquadMember, SquadRoom } from "@/types/squad";

interface SquadPhotoVaultProps {
  room: SquadRoom;
  currentMember: SquadMember;
  summary: ComputedSquadSummary;
  onCelebrate: () => void;
}

async function compressImageFile(file: File): Promise<string> {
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
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to load file"));
    reader.readAsDataURL(file);
  });
}

export function SquadPhotoVault({
  room,
  currentMember,
  summary,
  onCelebrate,
}: SquadPhotoVaultProps) {
  const [photos, setPhotos] = useState<CommunityPhotoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [fearScore, setFearScore] = useState(7);
  const [sharePublic, setSharePublic] = useState(true);
  const [selectedExpId, setSelectedExpId] = useState(summary.winningAdventure.experienceId);
  const [bingoDone, setBingoDone] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadPhotos = useCallback(async () => {
    try {
      const res = await fetch(`/api/community?roomCode=${encodeURIComponent(room.code)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.posts)) {
        setPhotos(data.posts);
      }
    } finally {
      setLoading(false);
    }
  }, [room.code]);

  useEffect(() => {
    void loadPhotos();
  }, [loadPhotos]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    try {
      const compressed = await compressImageFile(file);
      setPreviewDataUrl(compressed);
      sfx.pop();
    } catch {
      setUploadError("Please pick a valid JPG/PNG image.");
    }
  };

  const handleDropPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewDataUrl) {
      setUploadError("Tap to pick a trip photo first!");
      return;
    }
    if (!caption.trim()) {
      setUploadError("Add a quick funny caption!");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      const exp =
        SAMPLE_EXPERIENCES.find((item) => item.id === selectedExpId) ?? SAMPLE_EXPERIENCES[0];
      const meta = ADVENTURE_PLAY_META[exp.id];
      const myRoast = summary.roastTitles.find((r) => r.memberId === currentMember.id);

      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          roomCode: room.code,
          isPublic: sharePublic,
          squadName: room.name,
          authorName: currentMember.name,
          authorAvatar: currentMember.avatar,
          experienceId: exp.id,
          experienceName: exp.name,
          locationLabel: meta?.locationVibe ?? "Bucketlistt India",
          imageUrl: previewDataUrl,
          caption: caption.trim(),
          roastTag: myRoast ? `${myRoast.roastEmoji} ${myRoast.roastTitle}` : "🔥 Squad Memory",
          fearScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setPhotos((prev) => [data.post, ...prev]);
      setPreviewDataUrl(null);
      setCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      sfx.win();
      onCelebrate();
      void trackEvent("photo_dropped", {
        properties: {
          room_code: room.code,
          is_public: sharePublic,
          experience_id: exp.id,
        },
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleReact = async (postId: string, reaction: "fire" | "laugh" | "send") => {
    sfx.pop();
    setPhotos((prev) =>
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

  return (
    <div className="space-y-6">
      {/* Top Upload + Trip Photo Bingo Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Upload Card */}
        <form
          onSubmit={handleDropPhoto}
          className="lg:col-span-7 min-w-0 rounded-[28px] border-2 border-[#0B1020] bg-white p-4 sm:p-6 shadow-[0_8px_0_rgba(11,16,32,0.1)] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#0B1020]">
                📸 SQUAD TRIP DUMP VAULT
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#0B1020] mt-1.5">
                All your trip photos in 1 place
              </h2>
              <p className="text-xs text-[#525B6D]">
                No more begging &ldquo;bro gallery se photos bhej!&rdquo; in WhatsApp.
              </p>
            </div>
          </div>

          {/* Photo Picker Zone */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {previewDataUrl ? (
            <div className="relative h-56 w-full overflow-hidden rounded-2xl border-2 border-[#0B1020] bg-[#0B1020]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewDataUrl}
                alt="Selected trip photo preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-3 right-3 rounded-xl bg-[#0B1020]/85 px-3 py-1.5 text-xs font-extrabold text-[#C8FF00] cursor-pointer"
              >
                Change Photo
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-[#0B1020]/30 bg-[#FAF9F6] hover:border-[#F24822] hover:bg-[#FFF5F2] py-8 px-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1020] text-[#C8FF00]">
                <ImagePlus className="h-6 w-6" />
              </span>
              <span className="font-display text-sm font-extrabold text-[#0B1020]">
                Tap to drop a trip photo or selfie
              </span>
              <span className="text-[11px] text-[#525B6D]">
                Auto-compressed for instant squad sharing
              </span>
            </button>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0B1020] mb-1">
                Adventure
              </label>
              <select
                value={selectedExpId}
                onChange={(e) => setSelectedExpId(e.target.value)}
                className="w-full rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3 py-2.5 text-xs font-bold text-[#0B1020] focus:border-[#0B1020] focus:outline-none"
              >
                {SAMPLE_EXPERIENCES.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0B1020] mb-1">
                Honest Fear Rating: {fearScore}/10
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={fearScore}
                onChange={(e) => setFearScore(Number(e.target.value))}
                className="w-full accent-[#F24822] mt-2 cursor-pointer"
              />
            </div>
          </div>

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={140}
            placeholder="Funny roast caption (e.g. '2 sec before crying on 83m edge 😂')"
            className="w-full rounded-xl border-2 border-[#E6E1D6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-[#0B1020] focus:border-[#0B1020] focus:bg-white focus:outline-none"
          />

          {/* Opt-in Toggle for Public Thrill Wall */}
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              setSharePublic((v) => !v);
            }}
            className={`w-full flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              sharePublic
                ? "border-[#0B1020] bg-[#C8FF00]/25 text-[#0B1020]"
                : "border-[#E6E1D6] bg-[#FAF9F6] text-[#525B6D]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {sharePublic ? <Globe2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              <span>
                {sharePublic
                  ? "Also feature on Public Thrill Wall 🌍"
                  : "Keep Private to this Squad Room only 🔒"}
              </span>
            </span>
            <span className="font-mono text-[10px] font-extrabold uppercase">
              {sharePublic ? "PUBLIC" : "PRIVATE"}
            </span>
          </button>

          {uploadError && (
            <p className="text-xs font-bold text-rose-600">{uploadError}</p>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="btn-tactile-coral w-full inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#F24822] px-5 text-sm font-extrabold text-white disabled:opacity-50 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4 text-[#C8FF00]" />
            )}
            <span>{uploading ? "Dropping into Vault..." : "Drop Photo in Squad Vault"}</span>
          </button>
        </form>

        {/* During-Trip Photo Bingo Card */}
        <div className="lg:col-span-5 min-w-0 rounded-[28px] border-2 border-[#0B1020] bg-[#0B1020] p-4 sm:p-6 text-white flex flex-col justify-between space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF00]">
              🎯 DURING-TRIP PHOTO BINGO
            </span>
            <h3 className="font-display text-2xl font-extrabold mt-2">
              Complete these on the trip!
            </h3>
            <p className="text-xs text-white/70 mt-1">
              Tick off each moment as your squad captures it &amp; drops it into the vault.
            </p>
          </div>

          <div className="space-y-2.5">
            {TRIP_BINGO_PROMPTS.map((item) => {
              const checked = bingoDone.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setBingoDone((prev) =>
                      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-left text-xs font-bold transition-all cursor-pointer ${
                    checked
                      ? "border-[#C8FF00] bg-[#C8FF00]/20 text-[#C8FF00]"
                      : "border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/10"
                  }`}
                >
                  <span className={checked ? "line-through opacity-80" : ""}>{item}</span>
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      checked ? "text-[#C8FF00]" : "text-white/30"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-3.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-white/75">Bingo Progress</span>
            <span className="font-mono font-extrabold text-[#C8FF00]">
              {bingoDone.length}/{TRIP_BINGO_PROMPTS.length} unlocked
            </span>
          </div>
        </div>
      </div>

      {/* Squad Vault Gallery */}
      <div className="space-y-3">
        <h3 className="font-display text-xl font-extrabold text-[#0B1020] flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#F24822]" />
          <span>
            {room.name} Gallery ({photos.length})
          </span>
        </h3>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#0B1020]" />
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-[#D5D0C3] bg-white p-8 text-center space-y-2">
            <p className="text-3xl">📷</p>
            <p className="font-display text-base font-extrabold text-[#0B1020]">
              No squad photos dropped yet!
            </p>
            <p className="text-xs text-[#525B6D]">
              Upload your first trip photo above — everyone in Room {room.code} sees it live here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-3xl border-2 border-[#0B1020] bg-white shadow-sm flex flex-col"
              >
                <div className="relative h-56 w-full bg-[#0B1020]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#0B1020]/85 px-2.5 py-1 text-[10px] font-extrabold text-[#C8FF00]">
                    {post.roastTag}
                  </span>
                  <span className="absolute bottom-3 left-3 text-xs font-extrabold text-white">
                    {post.authorAvatar} {post.authorName} · Fear {post.fearScore}/10
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase text-[#F24822]">
                      {post.experienceName}
                    </p>
                    <p className="text-sm font-bold text-[#0B1020] mt-1 leading-snug">
                      &ldquo;{post.caption}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E6E1D6]">
                    <button
                      type="button"
                      onClick={() => void handleReact(post.id, "fire")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] cursor-pointer"
                    >
                      <Flame className="h-3.5 w-3.5 text-[#F24822]" /> {post.reactions.fire}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReact(post.id, "laugh")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] cursor-pointer"
                    >
                      😂 {post.reactions.laugh}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReact(post.id, "send")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E1D6] px-2.5 py-1 text-xs font-extrabold text-[#0B1020] hover:border-[#0B1020] cursor-pointer"
                    >
                      🪂 {post.reactions.send}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
