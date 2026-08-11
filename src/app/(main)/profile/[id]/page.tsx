"use client";

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FullProfile } from "@/components/profile/full-profile";

export default function ProfilePage() {
  const params = useParams();
  const id = String(params.id);
  const supabase = createClient();

  const [profileUser, setProfileUser] = React.useState<any>(null);
  const [authUserId, setAuthUserId] = React.useState<string | null>(null);
  const [followersCount, setFollowersCount] = React.useState(0);
  const [followingCount, setFollowingCount] = React.useState(0);
  const [postsCount, setPostsCount] = React.useState(0);
  const [connectionStatus, setConnectionStatus] = React.useState<any>(null);
  const [enrichedPosts, setEnrichedPosts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);

    (async () => {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!alive) return;

      const authId = authUser?.id ?? null;
      setAuthUserId(authId);

      const { data: profileUserData, error } = await supabase
        .from("users")
        .select("*, profile:profiles(*)")
        .eq("id", id)
        .single();
      if (!alive) return;
      if (error || !profileUserData) {
        setNotFoundState(true);
        setLoading(false);
        return;
      }

      const profileUserDataSafe = {
        ...profileUserData,
        profile: profileUserData.profile ?? null,
      };

      const isOwnProfile = authId === id;

      const [followersRes, followingRes, postsRes] = await Promise.all([
        supabase
          .from("connections")
          .select("*", { count: "exact", head: true })
          .eq("receiverId", id)
          .eq("status", "ACCEPTED"),
        supabase
          .from("connections")
          .select("*", { count: "exact", head: true })
          .eq("requesterId", id)
          .eq("status", "ACCEPTED"),
        supabase
          .from("posts")
          .select("*", { count: "exact", head: true })
          .eq("authorId", id),
      ]);
      if (!alive) return;

      const followersCountData = followersRes.count ?? 0;
      const followingCountData = followingRes.count ?? 0;
      const postsCountData = postsRes.count ?? 0;

      let connectionStatusData = null;
      if (!isOwnProfile && authId) {
        const { data: conn } = await supabase
          .from("connections")
          .select("id, status, requesterId")
          .or(
            `and(requesterId.eq.${authId},receiverId.eq.${id}),and(requesterId.eq.${id},receiverId.eq.${authId})`
          )
          .maybeSingle();
        if (!alive) return;
        connectionStatusData = conn
          ? {
              status: conn.status,
              connectionId: conn.id,
              isRequester: conn.requesterId === authId,
            }
          : null;
      }

      const { data: userPosts } = await supabase
        .from("posts")
        .select("*, author:authorId(id, name, avatarUrl, role, sport, team)")
        .eq("authorId", id)
        .order("createdAt", { ascending: false })
        .range(0, 19);
      if (!alive) return;

      const postIds = (userPosts ?? []).map((p: any) => p.id);

      let likedIds: string[] = [];
      let savedIds: string[] = [];
      if (authId && postIds.length > 0) {
        const [likesRes, savesRes] = await Promise.all([
          supabase
            .from("post_likes")
            .select("postId")
            .in("postId", postIds)
            .eq("userId", authId),
          supabase
            .from("saved_posts")
            .select("postId")
            .in("postId", postIds)
            .eq("userId", authId),
        ]);
        if (!alive) return;
        likedIds = (likesRes.data ?? []).map((l: any) => l.postId);
        savedIds = (savesRes.data ?? []).map((s: any) => s.postId);
      }

      const likedSet = new Set(likedIds);
      const savedSet = new Set(savedIds);

      const enrichedPostsData = (userPosts ?? []).map((p: any) => ({
        ...p,
        author: p.author
          ? {
              ...p.author,
              _count: {
                followers: followersCountData,
                following: followingCountData,
              },
            }
          : {
              id: p.authorId,
              name: null,
              avatarUrl: null,
              role: "",
              sport: null,
              team: null,
              _count: {
                followers: followersCountData,
                following: followingCountData,
              },
            },
        likedByMe: likedSet.has(p.id),
        savedByMe: savedSet.has(p.id),
      }));

      setProfileUser(profileUserDataSafe);
      setFollowersCount(followersCountData);
      setFollowingCount(followingCountData);
      setPostsCount(postsCountData);
      setConnectionStatus(connectionStatusData);
      setEnrichedPosts(enrichedPostsData);
      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  if (notFoundState) notFound();

  if (loading || !profileUser) {
    return (
      <div className="max-w-4xl mx-auto pb-12 bg-[#0a0a0f] min-h-screen">
        <div className="h-48 sm:h-64 rounded-t-xl bg-gray-800 animate-pulse" />
        <div className="px-4 sm:px-8 pb-6 -mt-16">
          <div className="h-24 w-24 rounded-full border-4 border-[#0a0a0f] bg-gray-700 animate-pulse" />
          <div className="mt-4 h-7 w-48 bg-gray-800 rounded animate-pulse" />
          <div className="mt-2 h-4 w-64 bg-gray-800 rounded animate-pulse" />
        </div>
        <div className="px-4 sm:px-8 py-4 grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl border border-gray-800 bg-gray-900 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <FullProfile
      profileUser={profileUser}
      currentUserId={authUserId}
      isOwnProfile={authUserId === id}
      followersCount={followersCount}
      followingCount={followingCount}
      postsCount={postsCount}
      connectionStatus={connectionStatus}
      enrichedPosts={enrichedPosts}
    />
  );
}
