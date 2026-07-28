import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

import { CreatePost } from "@/components/feed/create-post";
import { PostFeed } from "@/components/feed/post-feed";
import { UserSummaryCard } from "@/components/feed/user-summary-card";

export default async function FeedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      role: true,
      sport: true,
      team: true,
      location: true,
      position: true,
      subscriptionTier: true,
    },
  });

  if (!dbUser) return null;

  const [posts, connectionsCount, postsCount] = await Promise.all([
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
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
      },
    }),
    prisma.connection.count({
      where: {
        OR: [{ requesterId: user.id }, { receiverId: user.id }],
        status: "ACCEPTED",
      },
    }),
    prisma.post.count({
      where: { authorId: user.id },
    }),
  ]);

  const enrichedPosts = await Promise.all(
    posts.map(async (post: any) => {
      const [likes, likedByMe, savedByMe] = await Promise.all([
        prisma.postLike.findMany({
          where: { postId: post.id },
          take: 3,
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        }),
        prisma.postLike.findFirst({
          where: { postId: post.id, userId: user.id },
        }),
        prisma.savedPost.findFirst({
          where: { postId: post.id, userId: user.id },
        }),
      ]);

      return {
        ...post,
        likes,
        likedByMe: !!likedByMe,
        savedByMe: !!savedByMe,
        comments: [],
      };
    })
  );

  return (
    <div className="flex gap-6">
      <div className="hidden xl:block w-[300px] shrink-0">
        <UserSummaryCard
          user={dbUser}
          stats={{ connections: connectionsCount, posts: postsCount }}
        />
      </div>

      <div className="flex-1 min-w-0">
        <CreatePost
          user={{ name: dbUser.name, avatarUrl: dbUser.avatarUrl }}
        />
        <div className="mt-4">
          <PostFeed posts={enrichedPosts} currentUserId={user.id} />
        </div>
      </div>

      <div className="hidden xl:block w-[300px] shrink-0">
        <div className="sticky top-24 space-y-4">
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="font-semibold text-foreground mb-3">
              Trending Sports
            </h3>
            <div className="space-y-3">
              {["Football", "Basketball", "Soccer", "Tennis", "Cricket"].map((sport) => (
                <div key={sport} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{sport}</span>
                  <span className="text-xs text-muted-foreground/60">
                    {Math.floor(Math.random() * 2000 + 500)} posts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="font-semibold text-foreground mb-3">
              Suggested Connections
            </h3>
            <p className="text-sm text-muted-foreground">
              Complete your profile to see suggested connections.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
