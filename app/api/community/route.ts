import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createCommunityPost,
  listCommunityPosts,
  reactToCommunityPost,
} from "@/lib/community/store";

const CreatePostSchema = z.object({
  action: z.literal("create"),
  roomCode: z.string().max(12).nullable().optional(),
  isPublic: z.boolean().default(true),
  squadName: z.string().trim().min(1).max(48),
  authorName: z.string().trim().min(1).max(24),
  authorAvatar: z.string().max(8).default("🦊"),
  experienceId: z.string().min(2).max(64),
  experienceName: z.string().min(2).max(80),
  locationLabel: z.string().min(2).max(80),
  imageUrl: z.string().min(5).max(1_500_000), // Supports compressed data URL or /images/...
  caption: z.string().trim().min(1).max(160),
  roastTag: z.string().max(40).default("🔥 Full Send"),
  fearScore: z.number().min(1).max(10).default(5),
});

const ReactPostSchema = z.object({
  action: z.literal("react"),
  postId: z.string().min(1).max(80),
  reaction: z.enum(["fire", "laugh", "send"]),
});

const CommunityPostActionSchema = z.discriminatedUnion("action", [
  CreatePostSchema,
  ReactPostSchema,
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomCode = searchParams.get("roomCode");
  const posts = listCommunityPosts({
    roomCode: roomCode || null,
    includeShowcase: !roomCode,
  });
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CommunityPostActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please add a photo and short caption to share." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "react") {
      const updated = reactToCommunityPost(parsed.data.postId, parsed.data.reaction);
      if (!updated) {
        return NextResponse.json({ error: "Post not found." }, { status: 404 });
      }
      return NextResponse.json({ post: updated });
    }

    const post = createCommunityPost(parsed.data);
    return NextResponse.json({ post }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save trip photo right now." },
      { status: 500 }
    );
  }
}
