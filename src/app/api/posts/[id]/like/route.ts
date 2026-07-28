import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: postId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const post = await prisma.post.findUnique({ where: { id: postId } });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const existing = await prisma.postLike.findUnique({
      where: { userId_postId: { userId: user.id, postId } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.postLike.delete({ where: { id: existing.id } }),
        prisma.post.update({
          where: { id: postId },
          data: { likesCount: { decrement: 1 } },
        }),
      ]);

      const updatedPost = await prisma.post.findUnique({
        where: { id: postId },
        select: { likesCount: true },
      });

      return NextResponse.json({
        isLiked: false,
        likesCount: updatedPost?.likesCount ?? 0,
      });
    }

    await prisma.$transaction([
      prisma.postLike.create({ data: { userId: user.id, postId } }),
      prisma.post.update({
        where: { id: postId },
        data: { likesCount: { increment: 1 } },
      }),
    ]);

    if (post.authorId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: post.authorId,
          type: "POST_LIKE",
          title: "New Like",
          content: `${user.user_metadata?.name ?? "Someone"} liked your post`,
          relatedUserId: user.id,
          relatedPostId: postId,
        },
      });
    }

    const updatedPost = await prisma.post.findUnique({
      where: { id: postId },
      select: { likesCount: true },
    });

    return NextResponse.json({
      isLiked: true,
      likesCount: updatedPost?.likesCount ?? 0,
    });
  } catch (error) {
    console.error("Like toggle error:", error);
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}
