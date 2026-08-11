"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";

import { CreatePost } from "@/components/feed/create-post";
import { PostFeed } from "@/components/feed/post-feed";
import { UserSummaryCard } from "@/components/feed/user-summary-card";
import type { PostWithAuthor } from "@/types";

interface DbUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
  team: string | null;
  location: string | null;
  position: string | null;
  subscriptionTier?: string;
}

export default function FeedPage() {
  const supabase = createClient();
  const [user, setUser] = React.useState<{ id: string } | null>(null);
  const [dbUser, setDbUser] = React.useState<DbUser | null>(null);
  const [posts, setPosts] = React.useState<PostWithAuthor[] | null>(null);
  const [connectionsCount, setConnectionsCount] = React.useState(0);
  const [postsCount, setPostsCount] = React.useState(0);

  React.useEffect(() => {
    let alive = true;

    (async () => {
      const {
        data: { user: u },
      } = await supabase.auth.getUser();
      if (!u) return;
      if (!alive) return;
      setUser({ id: u.id });

      const { data: dbU } = await supabase
        .from("users")
        .select("id, name, avatarUrl, role, sport, team, location, position, subscriptionTier")
        .eq("id", u.id)
        .single();
      if (!dbU) return;
      if (!alive) return;
      setDbUser({
        ...(dbU as DbUser),
        subscriptionTier: dbU.subscriptionTier ?? undefined,
      });

      const { data: rawPosts } = await supabase
        .from("posts")
        .select("id, authorId, content, type, imageUrl, videoUrl, likesCount, commentsCount, sharesCount, createdAt, author:authorId(id, name, avatarUrl, role, sport, team)")
        .order("createdAt", { ascending: false })
        .limit(20);

      const { count: connCount } = await supabase
        .from("connections")
        .select("*", { count: "exact", head: true })
        .or(`requesterId.eq.${u.id},receiverId.eq.${u.id}`)
        .eq("status", "ACCEPTED");

      const { count: myPosts } = await supabase
        .from("posts")
        .select("*", { count: "exact", head: true })
        .eq("authorId", u.id);

      if (!alive) return;

      const postIds = (rawPosts ?? []).map((p: any) => p.id);

      let likedByMe: any[] = [];
      let savedByMe: any[] = [];

      if (postIds.length > 0) {
        const [likedRes, savedRes] = await Promise.all([
          supabase
            .from("post_likes")
            .select("id, postId")
            .in("postId", postIds)
            .eq("userId", u.id),
          supabase
            .from("saved_posts")
            .select("id, postId")
            .in("postId", postIds)
            .eq("userId", u.id),
        ]);
        likedByMe = likedRes.data ?? [];
        savedByMe = savedRes.data ?? [];
      }

      const enrichedPosts = (rawPosts ?? []).map((post: any) => ({
        ...post,
        likedByMe: likedByMe.some((l) => l.postId === post.id),
        savedByMe: savedByMe.some((s) => s.postId === post.id),
        comments: [],
      }));

      setPosts(enrichedPosts as PostWithAuthor[]);
      setConnectionsCount(connCount ?? 0);
      setPostsCount(myPosts ?? 0);
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (!user || !dbUser || !posts) {
    return (
      <div className="flex gap-6">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="h-24 rounded-xl border border-border bg-card animate-pulse" />
          <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />
        </div>
      </div>
    );
  }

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
          <PostFeed posts={posts} currentUserId={user.id} />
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
