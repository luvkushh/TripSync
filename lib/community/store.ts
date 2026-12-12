import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { CommunityPhotoPost } from "@/types/community";

interface CommunityDb {
  posts: CommunityPhotoPost[];
}

const LOCAL_COMMUNITY_PATH = path.join(process.cwd(), ".tripsync-community-local.json");

const SHOWCASE_POSTS: CommunityPhotoPost[] = [
  {
    id: "showcase-bungee-1",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "Delhi to Rishikesh Crew",
    authorName: "Rohan",
    authorAvatar: "🪂",
    experienceId: "rishikesh-bungee",
    experienceName: "Rishikesh 83m Bungee Jumping",
    locationLabel: "Mohanchatti, Rishikesh",
    imageUrl: "/images/rishikesh-bungee.jpg",
    caption: "2 seconds before screaming my lungs out — worth every single second!",
    roastTag: "🔥 Certified Ride-or-Die",
    fearScore: 9,
    reactions: { fire: 42, laugh: 18, send: 29 },
    createdAt: "2026-12-10T09:30:00.000Z",
  },
  {
    id: "showcase-rafting-2",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "No More 'Kal Dekhte Hain'",
    authorName: "Ananya",
    authorAvatar: "🌊",
    experienceId: "rishikesh-rafting",
    experienceName: "Rishikesh 16km River Rafting",
    locationLabel: "Shivpuri, Rishikesh",
    imageUrl: "/images/rafting.jpg",
    caption: "Ganga splash hit straight on the face, best ₹120 10% lock decision ever.",
    roastTag: "💨 Former 'Kal Dekhte Hain' Champ",
    fearScore: 4,
    reactions: { fire: 36, laugh: 24, send: 31 },
    createdAt: "2026-12-11T11:15:00.000Z",
  },
  {
    id: "showcase-tehri-3",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "College Reunion Gang",
    authorName: "Dev",
    authorAvatar: "🦊",
    experienceId: "tehri-paragliding-jetski",
    experienceName: "Tehri Lake Paragliding & Jet Ski",
    locationLabel: "Tehri Lake, Uttarakhand",
    imageUrl: "/images/tehri-paragliding.jpg",
    caption: "Emerald water + Himalayan breeze. Even our Camera Crew friend jumped!",
    roastTag: "📸 Camera Crew Converted",
    fearScore: 6,
    reactions: { fire: 51, laugh: 12, send: 34 },
    createdAt: "2026-12-11T14:20:00.000Z",
  },
  {
    id: "showcase-corbett-4",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "Safe-Mode Royalty",
    authorName: "Priya",
    authorAvatar: "🐯",
    experienceId: "jim-corbett-safari",
    experienceName: "Jim Corbett Jungle Safari",
    locationLabel: "Jim Corbett, Uttarakhand",
    imageUrl: "/images/jim-corbett-safari.jpg",
    caption: "Zero height panic, golden morning mist, spotted fresh pugmarks on the trail!",
    roastTag: "🛡️ Safe-Mode MVP",
    fearScore: 2,
    reactions: { fire: 28, laugh: 9, send: 22 },
    createdAt: "2026-12-11T16:45:00.000Z",
  },
  {
    id: "showcase-zipline-5",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "Office Escape Squad",
    authorName: "Kabir",
    authorAvatar: "⚡",
    experienceId: "mussoorie-zipline-skywalk",
    experienceName: "Mussoorie Zipline & Skywalk",
    locationLabel: "Mussoorie Hills",
    imageUrl: "/images/mussoorie-zipline.jpg",
    caption: "Took Friday off, locked 10% on Thursday night, zipping over pine valleys by noon!",
    roastTag: "🔥 Certified Ride-or-Die",
    fearScore: 5,
    reactions: { fire: 33, laugh: 15, send: 27 },
    createdAt: "2026-12-12T07:10:00.000Z",
  },
  {
    id: "showcase-jaipur-6",
    roomCode: null,
    isPublic: true,
    isShowcase: true,
    squadName: "Pink City Sunrise Crew",
    authorName: "Meera",
    authorAvatar: "🎈",
    experienceId: "jaipur-hot-air-balloon",
    experienceName: "Jaipur Hot Air Balloon",
    locationLabel: "Amber & Aravallis, Jaipur",
    imageUrl: "/images/jaipur-balloon.jpg",
    caption: "Golden hour above Jaipur forts — zero fear, 100/10 Instagram Story moment.",
    roastTag: "✨ Sunrise Bucket List",
    fearScore: 3,
    reactions: { fire: 47, laugh: 7, send: 38 },
    createdAt: "2026-12-12T08:05:00.000Z",
  },
];

const globalForCommunity = globalThis as unknown as {
  __tripSyncCommunityDb?: CommunityDb;
};

function readCommunityDb(): CommunityDb {
  try {
    if (fs.existsSync(LOCAL_COMMUNITY_PATH)) {
      const raw = fs.readFileSync(LOCAL_COMMUNITY_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<CommunityDb>;
      const db: CommunityDb = { posts: parsed.posts ?? [] };
      globalForCommunity.__tripSyncCommunityDb = db;
      return db;
    }
  } catch {
    // Fallback to memory
  }
  if (!globalForCommunity.__tripSyncCommunityDb) {
    globalForCommunity.__tripSyncCommunityDb = { posts: [] };
  }
  return globalForCommunity.__tripSyncCommunityDb;
}

function writeCommunityDb(db: CommunityDb): void {
  globalForCommunity.__tripSyncCommunityDb = db;
  try {
    fs.writeFileSync(LOCAL_COMMUNITY_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Read-only fallback
  }
}

export function listCommunityPosts(options?: {
  roomCode?: string | null;
  includeShowcase?: boolean;
}): CommunityPhotoPost[] {
  const db = readCommunityDb();
  if (options?.roomCode) {
    const code = options.roomCode.toUpperCase();
    return db.posts
      .filter((p) => p.roomCode?.toUpperCase() === code)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const userPublic = db.posts.filter((p) => p.isPublic);
  const combined =
    options?.includeShowcase === false ? userPublic : [...userPublic, ...SHOWCASE_POSTS];

  return combined.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createCommunityPost(input: {
  roomCode?: string | null;
  isPublic: boolean;
  squadName: string;
  authorName: string;
  authorAvatar: string;
  experienceId: string;
  experienceName: string;
  locationLabel: string;
  imageUrl: string;
  caption: string;
  roastTag: string;
  fearScore: number;
}): CommunityPhotoPost {
  const db = readCommunityDb();
  const post: CommunityPhotoPost = {
    id: crypto.randomUUID(),
    roomCode: input.roomCode ? input.roomCode.toUpperCase() : null,
    isPublic: input.isPublic,
    squadName: input.squadName.trim().slice(0, 48) || "ColdFeet Squad",
    authorName: input.authorName.trim().slice(0, 24) || "Explorer",
    authorAvatar: input.authorAvatar.slice(0, 6) || "🦊",
    experienceId: input.experienceId,
    experienceName: input.experienceName,
    locationLabel: input.locationLabel,
    imageUrl: input.imageUrl,
    caption: input.caption.trim().slice(0, 160),
    roastTag: input.roastTag.trim().slice(0, 40) || "🔥 Full Send",
    fearScore: Math.max(1, Math.min(10, Math.round(input.fearScore))),
    reactions: { fire: 1, laugh: 0, send: 0 },
    createdAt: new Date().toISOString(),
  };

  db.posts.unshift(post);
  db.posts = db.posts.slice(0, 120);
  writeCommunityDb(db);
  return post;
}

export function reactToCommunityPost(
  postId: string,
  reaction: "fire" | "laugh" | "send"
): CommunityPhotoPost | null {
  const db = readCommunityDb();
  const found = db.posts.find((p) => p.id === postId);
  if (found) {
    found.reactions[reaction] += 1;
    writeCommunityDb(db);
    return found;
  }

  // Allow reacting to showcase posts in-memory during session
  const showcase = SHOWCASE_POSTS.find((p) => p.id === postId);
  if (showcase) {
    showcase.reactions[reaction] += 1;
    return showcase;
  }
  return null;
}
