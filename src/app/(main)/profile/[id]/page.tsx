import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { FullProfile } from "@/components/profile/full-profile";
import type { PostLike, PostWithAuthor, SavedPost } from "@/types";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  const profileUser = await prisma.user.findUnique({
    where: { id },
    include: { profile: true },
  });

  if (!profileUser) {
    notFound();
  }

  const isOwnProfile = authUser?.id === id;

  const [
    followersCount,
    followingCount,
    postsCount,
    connectionStatus,
  ] = await Promise.all([
    prisma.connection.count({
      where: { receiverId: id, status: "ACCEPTED" },
    }),
    prisma.connection.count({
      where: { requesterId: id, status: "ACCEPTED" },
    }),
    prisma.post.count({ where: { authorId: id } }),
    isOwnProfile
      ? null
      : prisma.connection.findFirst({
          where: {
            OR: [
              { requesterId: authUser?.id ?? "", receiverId: id },
              { requesterId: id, receiverId: authUser?.id ?? "" },
            ],
          },
        }),
  ]);

  const userPosts = await prisma.post.findMany({
    where: { authorId: id },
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
    take: 20,
  });

  const postIds = userPosts.map((p: any) => p.id);
  const [likes, saves] = authUser
    ? await Promise.all([
        prisma.postLike.findMany({
          where: { userId: authUser.id, postId: { in: postIds } },
          select: { postId: true },
        }),
        prisma.savedPost.findMany({
          where: { userId: authUser.id, postId: { in: postIds } },
          select: { postId: true },
        }),
      ])
    : [[], []];

  const likedSet = new Set(likes.map((l: any) => l.postId));
  const savedSet = new Set(saves.map((s: any) => s.postId));

  const enrichedPosts: PostWithAuthor[] = userPosts.map((p: any) => ({
    ...p,
    author: {
      ...p.author,
      _count: {
        followers: followersCount,
        following: followingCount,
      },
    },
    likedByMe: likedSet.has(p.id),
    savedByMe: savedSet.has(p.id),
  }));

  const connStatusData = connectionStatus
    ? {
        status: connectionStatus.status,
        connectionId: connectionStatus.id,
        isRequester: connectionStatus.requesterId === authUser?.id,
      }
    : null;

  return (
    <FullProfile
      profileUser={profileUser}
      currentUserId={authUser?.id ?? null}
      isOwnProfile={isOwnProfile}
      followersCount={followersCount}
      followingCount={followingCount}
      postsCount={postsCount}
      connectionStatus={connStatusData}
      enrichedPosts={enrichedPosts}
    />
  );
}
