import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/session";

import { CreatePost } from "@/components/feed/create-post";
import { PostFeed } from "@/components/feed/post-feed";
import { UserSummaryCard } from "@/components/feed/user-summary-card";

export default async function FeedPage() {
  const supabase = await createClient();
  const user = await getSessionUser();

  if (!user) return null;

  const { data: dbUser } = await supabase
    .from("users")
    .select("id, name, avatarUrl, role, sport, team, location, position, subscriptionTier")
    .eq("id", user.id)
    .single();

  if (!dbUser) return null;

  const { data: posts } = await supabase
    .from("posts")
    .select("id, authorId, content, type, mediaUrl, createdAt, author:authorId(id, name, avatarUrl, role, sport, team)")
    .order("createdAt", { ascending: false })
    .limit(20);

  const { count: connectionsCount } = await supabase
    .from("connections")
    .select("*", { count: "exact", head: true })
    .or(`requesterId.eq.${user.id},receiverId.eq.${user.id}`)
    .eq("status", "ACCEPTED");

  const { count: postsCount } = await supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("authorId", user.id);

  const postIds = (posts ?? []).map((p: any) => p.id);

  let allLikes: any[] = [];
  let likedByMe: any[] = [];
  let savedByMe: any[] = [];

  if (postIds.length > 0) {
    const [likesRes, likedRes, savedRes] = await Promise.all([
      supabase
        .from("post_likes")
        .select("id, userId, postId, user:userId(id, name, avatarUrl)")
        .in("postId", postIds),
      supabase
        .from("post_likes")
        .select("id, postId")
        .in("postId", postIds)
        .eq("userId", user.id),
      supabase
        .from("saved_posts")
        .select("id, postId")
        .in("postId", postIds)
        .eq("userId", user.id),
    ]);
    allLikes = likesRes.data ?? [];
    likedByMe = likedRes.data ?? [];
    savedByMe = savedRes.data ?? [];
  }

  const enrichedPosts = (posts ?? []).map((post: any) => ({
    ...post,
    likes: allLikes.filter((l) => l.postId === post.id).slice(0, 3),
    likedByMe: likedByMe.some((l) => l.postId === post.id),
    savedByMe: savedByMe.some((s) => s.postId === post.id),
    comments: [],
  }));

  return (
    <div className="flex gap-6">
      <div className="hidden xl:block w-[300px] shrink-0">
        <UserSummaryCard
          user={dbUser}
          stats={{ connections: connectionsCount ?? 0, posts: postsCount ?? 0 }}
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
