import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { PostLike, SavedPost } from "@/types";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "10");
  const authorId = searchParams.get("authorId");
  const type = searchParams.get("type");

  try {
    const where: Record<string, unknown> = {};
    if (authorId) where.authorId = authorId;
    if (type) where.type = type;

    const skip = (page - 1) * pageSize;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              role: true,
              sport: true,
              team: true,
            },
          },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.post.count({ where }),
    ]);

    const postIds = posts.map((p: any) => p.id);

    const [likes, saves] = await Promise.all([
      prisma.postLike.findMany({
        where: { userId: user.id, postId: { in: postIds } },
        select: { postId: true },
      }),
      prisma.savedPost.findMany({
        where: { userId: user.id, postId: { in: postIds } },
        select: { postId: true },
      }),
    ]);

    const likedSet = new Set(likes.map((l: any) => l.postId));
    const savedSet = new Set(saves.map((s: any) => s.postId));

    const enriched = posts.map((post: any) => ({
      ...post,
      likedByMe: likedSet.has(post.id),
      savedByMe: savedSet.has(post.id),
    }));

    return NextResponse.json({
      data: enriched,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    console.error("Posts fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { content, imageUrl, videoUrl, type } = body;

  if (!content || !content.trim()) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  try {
    const post = await prisma.post.create({
      data: {
        authorId: user.id,
        content: content.trim(),
        imageUrl: imageUrl || null,
        videoUrl: videoUrl || null,
        type: type || "TEXT",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
          },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });

    return NextResponse.json({ data: post }, { status: 201 });
  } catch (error) {
    console.error("Post creation error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
