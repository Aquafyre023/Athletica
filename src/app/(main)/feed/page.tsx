import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

import { CreatePost } from "@/components/feed/create-post";
import { PostFeed } from "@/components/feed/post-feed";
import { UserSummaryCard } from "@/components/feed/user-summary-card";

export default async function FeedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const admin = createAdminClient();

  const { data: dbUser } = await admin
    .from("users")
    .select("id, name, avatarUrl, role, sport, team, location, position, subscriptionTier")
    .eq("id", user.id)
    .single();

  if (!dbUser) return null;

  const { data: posts } = await admin
    .from("posts")
    .select("id, authorId, content, type, mediaUrl, createdAt, author:authorId(id, name, avatarUrl, role, sport, team)")
    .order("createdAt", { ascending: false })
    .limit(20);

  const { count: connectionsCount } = await admin
    .from("connections")
    .select("*", { count: "exact", head: true })
    .or(`requesterId.eq.${user.id},receiverId.eq.${user.id}`)
    .eq("status", "ACCEPTED");

  const { count: postsCount } = await admin
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("authorId", user.id);

  const enrichedPosts = await Promise.all(
    (posts ?? []).map(async (post: any) => {
      const { data: likes } = await admin
        .from("post_likes")
        .select("id, userId, user:userId(id, name, avatarUrl)")
        .eq("postId", post.id)
        .limit(3);

      const { data: likedByMe } = await admin
        .from("post_likes")
        .select("id")
        .eq("postId", post.id)
        .eq("userId", user.id)
        .maybeSingle();

      const { data: savedByMe } = await admin
        .from("saved_posts")
        .select("id")
        .eq("postId", post.id)
        .eq("userId", user.id)
        .maybeSingle();

      return {
        ...post,
        likes: likes ?? [],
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
