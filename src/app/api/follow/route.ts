import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { targetUserId } = body;

  if (!targetUserId) {
    return NextResponse.json({ error: "targetUserId is required" }, { status: 400 });
  }

  if (user.id === targetUserId) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  try {
    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: user.id,
          followingId: targetUserId,
        },
      },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.follow.delete({ where: { id: existing.id } }),
      ]);

      const [isFollowing, followersCount] = await Promise.all([
        prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: user.id,
              followingId: targetUserId,
            },
          },
        }).then(Boolean),
        prisma.follow.count({ where: { followingId: targetUserId } }),
      ]);

      return NextResponse.json({ isFollowing, followersCount });
    }

    await prisma.follow.create({
      data: {
        followerId: user.id,
        followingId: targetUserId,
      },
    });

    if (user.id !== targetUserId) {
      await prisma.notification.create({
        data: {
          userId: targetUserId,
          type: "CONNECTION_REQUEST",
          title: "New Follower",
          content: `${user.user_metadata?.name ?? "Someone"} started following you`,
          relatedUserId: user.id,
        },
      });
    }

    const [isFollowing, followersCount] = await Promise.all([
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: user.id,
            followingId: targetUserId,
          },
        },
      }).then(Boolean),
      prisma.follow.count({ where: { followingId: targetUserId } }),
    ]);

    return NextResponse.json({ isFollowing, followersCount });
  } catch (error) {
    console.error("Follow toggle error:", error);
    return NextResponse.json({ error: "Failed to toggle follow" }, { status: 500 });
  }
}
