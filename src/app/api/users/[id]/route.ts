import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const profileUser = await prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        _count: {
          select: {
            postLikes: true,
            posts: true,
          },
        },
      },
    });

    if (!profileUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [followersCount, followingCount, isFollowing] = await Promise.all([
      prisma.follow.count({ where: { followingId: id } }),
      prisma.follow.count({ where: { followerId: id } }),
      user.id === id
        ? false
        : prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: user.id,
                followingId: id,
              },
            },
          }).then(Boolean),
    ]);

    return NextResponse.json({
      data: {
        ...profileUser,
        followersCount,
        followingCount,
        isFollowing,
      },
    });
  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.id !== id) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const body = await request.json();
  const {
    name,
    avatarUrl,
    coverImageUrl,
    bio,
    sport,
    position,
    team,
    location,
    website,
    phone,
    height,
    weight,
    age,
    experience,
  } = body;

  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(avatarUrl !== undefined && { avatarUrl }),
        ...(coverImageUrl !== undefined && { coverImageUrl }),
        ...(bio !== undefined && { bio }),
        ...(sport !== undefined && { sport }),
        ...(position !== undefined && { position }),
        ...(team !== undefined && { team }),
        ...(location !== undefined && { location }),
        ...(website !== undefined && { website }),
        ...(phone !== undefined && { phone }),
        ...(height !== undefined && { height }),
        ...(weight !== undefined && { weight }),
        ...(age !== undefined && { age: typeof age === "string" ? parseInt(age) : age }),
        ...(experience !== undefined && { experience }),
      },
      include: {
        profile: true,
      },
    });

    return NextResponse.json({ data: updatedUser });
  } catch (error) {
    console.error("User update error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
