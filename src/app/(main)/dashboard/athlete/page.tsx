"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatRelativeTime, formatNumber } from "@/lib/utils";
import {
  Users,
  UserPlus,
  FileText,
  Eye,
  Trophy,
  Edit3,
  QrCode,
  TrendingUp,
  Target,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Circle,
  Award,
  Play,
} from "lucide-react";

export default function AthleteDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [dbUser, setDbUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [upcomingTournaments, setUpcomingTournaments] = useState<any[]>([]);
  const [recentConnections, setRecentConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (alive) setLoading(false);
        return;
      }

      const userId = user.id;

      const [
        dbUserRes,
        profileRes,
        followersRes,
        followingRes,
        postsRes,
        recentPostsRes,
        tournamentsRes,
        connectionsRes,
      ] = await Promise.all([
        supabase
          .from("users")
          .select("id,name,avatarUrl,role,sport,position,team,height,weight,age,bio,experience,subscriptionTier")
          .eq("id", userId)
          .maybeSingle(),
        supabase.from("profiles").select("*").eq("userId", userId).maybeSingle(),
        supabase
          .from("connections")
          .select("*", { count: "exact", head: true })
          .eq("receiverId", userId)
          .eq("status", "ACCEPTED"),
        supabase
          .from("connections")
          .select("*", { count: "exact", head: true })
          .eq("requesterId", userId)
          .eq("status", "ACCEPTED"),
        supabase
          .from("posts")
          .select("*", { count: "exact", head: true })
          .eq("authorId", userId),
        supabase
          .from("posts")
          .select("id,content,type,createdAt")
          .eq("authorId", userId)
          .order("createdAt", { ascending: false })
          .limit(5),
        supabase
          .from("tournaments")
          .select("id,title,location,startTime")
          .gte("startTime", new Date().toISOString())
          .order("startTime", { ascending: true })
          .limit(4),
        supabase
          .from("connections")
          .select(
            "id,requesterId,receiverId,status,updatedAt,requester:requesterId(id,name,avatarUrl,role,sport),receiver:receiverId(id,name,avatarUrl,role,sport)"
          )
          .or(`requesterId.eq.${userId},receiverId.eq.${userId}`)
          .eq("status", "ACCEPTED")
          .order("updatedAt", { ascending: false })
          .limit(5),
      ]);

      if (!alive) return;

      const dbUser = dbUserRes.data ?? null;
      const profile = profileRes.data ?? null;

      if (!dbUser) {
        if (alive) {
          setUser(user);
          setLoading(false);
        }
        return;
      }

      let recentPosts = recentPostsRes.data ?? [];

      if (recentPosts.length > 0) {
        const countRows = await Promise.all(
          recentPosts.map(async (post: any) => {
            const [likesRes, commentsRes] = await Promise.all([
              supabase
                .from("post_likes")
                .select("*", { count: "exact", head: true })
                .eq("postId", post.id),
              supabase
                .from("comments")
                .select("*", { count: "exact", head: true })
                .eq("postId", post.id),
            ]);
            return {
              postId: post.id,
              likes: likesRes.count ?? 0,
              comments: commentsRes.count ?? 0,
            };
          })
        );

        const countMap = new Map(
          countRows.map((c) => [c.postId, c])
        );

        recentPosts = recentPosts.map((post: any) => ({
          ...post,
          _count: {
            likes: countMap.get(post.id)?.likes ?? 0,
            comments: countMap.get(post.id)?.comments ?? 0,
          },
        }));
      }

      if (!alive) return;

      setUser(user);
      setDbUser(dbUser);
      setProfile(profile);
      setFollowersCount(followersRes.count ?? 0);
      setFollowingCount(followingRes.count ?? 0);
      setPostsCount(postsRes.count ?? 0);
      setRecentPosts(recentPosts);
      setUpcomingTournaments(tournamentsRes.data ?? []);
      setRecentConnections(connectionsRes.data ?? []);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (!dbUser) return null;

  const profileViews = Math.floor(followersCount * 2.3 + postsCount * 1.5);

  const completionFields = [
    { label: "Name", filled: !!dbUser.name },
    { label: "Bio", filled: !!dbUser.bio },
    { label: "Sport", filled: !!dbUser.sport },
    { label: "Position", filled: !!dbUser.position },
    { label: "Avatar", filled: !!dbUser.avatarUrl },
    { label: "Height", filled: !!dbUser.height },
    { label: "Weight", filled: !!dbUser.weight },
    { label: "Experience", filled: !!dbUser.experience },
    { label: "Profile Summary", filled: !!profile?.summary },
    { label: "Skills", filled: (profile?.skills?.length ?? 0) > 0 },
    { label: "Achievements", filled: (profile?.achievements?.length ?? 0) > 0 },
    { label: "Highlight Videos", filled: (profile?.highlightVideos?.length ?? 0) > 0 },
  ];

  const completedCount = completionFields.filter((f) => f.filled).length;
  const completionPercent = Math.round(
    (completedCount / completionFields.length) * 100
  );

  const achievements = (profile?.achievements as { title: string; date?: string; description?: string }[] | null) ?? [];
  const highlightVideos = profile?.highlightVideos ?? [];

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shrink-0">
            <Target className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Athlete Dashboard
            </h1>
            <p className="text-sm text-gray-400">
              Track your progress and grow your career
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white">Profile Completion</h2>
          <span className="text-sm font-bold text-white">{completionPercent}%</span>
        </div>
        <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {completionFields.map((field) => (
            <div
              key={field.label}
              className="flex items-center gap-2 text-sm"
            >
              {field.filled ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-green-400 shrink-0" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-gray-600 shrink-0" />
              )}
              <span className={field.filled ? "text-gray-300" : "text-gray-500"}>
                {field.label}
              </span>
            </div>
          ))}
        </div>
        {completionPercent < 100 && (
          <Link
            href={`/profile/${user.id}`}
            className="inline-flex items-center gap-2 mt-4 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Complete your profile
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Followers", value: followersCount, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Following", value: followingCount, icon: UserPlus, color: "text-purple-400", bg: "bg-purple-500/10" },
          { label: "Posts", value: postsCount, icon: FileText, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "Profile Views", value: profileViews, icon: Eye, color: "text-amber-400", bg: "bg-amber-500/10" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors"
            >
              <div className={`h-10 w-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-white">{formatNumber(stat.value)}</p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800">
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Posts</h2>
              <Link
                href="/feed"
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                View all
              </Link>
            </div>
            {recentPosts.length > 0 ? (
              <div className="divide-y divide-gray-800">
                {recentPosts.map((post: any) => (
                  <div
                    key={post.id}
                    className="px-6 py-4 hover:bg-gray-800/50 transition-colors"
                  >
                    <p className="text-sm text-gray-300 line-clamp-2">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500">
                        {formatRelativeTime(post.createdAt)}
                      </span>
                      <span className="text-xs text-gray-500">
                        ❤️ {post._count.likes} · 💬 {post._count.comments}
                      </span>
                      {post.type !== "TEXT" && (
                        <span className="text-xs text-gray-600">
                          · {post.type}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <FileText className="h-10 w-10 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-3">
                  You haven&apos;t posted anything yet.
                </p>
                <Link
                  href="/feed"
                  className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                >
                  Create your first post
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {achievements.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800">
                <h2 className="text-lg font-semibold text-white">Achievements</h2>
              </div>
              <div className="divide-y divide-gray-800">
                {achievements.slice(0, 4).map((ach, idx) => (
                  <div key={idx} className="px-6 py-4 flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Award className="h-4.5 w-4.5 text-amber-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white">{ach.title}</p>
                      {ach.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {ach.description}
                        </p>
                      )}
                      {ach.date && (
                        <p className="text-xs text-gray-500 mt-0.5">{ach.date}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {highlightVideos.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800">
                <h2 className="text-lg font-semibold text-white">Highlight Videos</h2>
              </div>
              <div className="p-6 grid grid-cols-2 gap-3">
                {highlightVideos.slice(0, 4).map((video: string, idx: number) => (
                  <a
                    key={idx}
                    href={video}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                      <Play className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">
                        Video {idx + 1}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <div className="space-y-2">
              {[
                { label: "Edit Profile", href: `/profile/${user.id}`, icon: Edit3 },
                { label: "View QR Code", href: `/profile/${user.id}`, icon: QrCode },
                { label: "Find Tournaments", href: "/tournaments", icon: Trophy },
                { label: "Grow Network", href: "/network", icon: UserPlus },
                { label: "Settings", href: "/settings", icon: TrendingUp },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors group"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-gray-500 group-hover:text-white transition-colors" />
                    <span className="flex-1">{action.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>

          {upcomingTournaments.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">
                Upcoming Tournaments
              </h3>
              <div className="space-y-3">
                {upcomingTournaments.map((tournament: any) => (
                  <Link
                    key={tournament.id}
                    href="/tournaments"
                    className="block p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <p className="text-sm font-medium text-white truncate">
                      {tournament.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Calendar className="h-3 w-3 text-gray-500" />
                      <p className="text-xs text-gray-400">
                        {new Date(tournament.startTime).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    {tournament.location && (
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {tournament.location}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {recentConnections.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">
                Recent Connections
              </h3>
              <div className="space-y-2">
                {recentConnections.map((conn: any) => {
                  const other =
                    conn.requesterId === user.id
                      ? conn.receiver
                      : conn.requester;
                  return (
                    <Link
                      key={conn.id}
                      href={`/profile/${other.id}`}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0 overflow-hidden">
                        {other.avatarUrl ? (
                          <img
                            src={other.avatarUrl}
                            alt={other.name ?? ""}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-medium text-gray-300">
                            {(other.name ?? "?")[0]}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white truncate">
                          {other.name ?? "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {other.role === "ATHLETE" ? "Athlete" : other.role === "COACH" ? "Coach" : other.role}
                          {other.sport ? ` · ${other.sport}` : ""}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-xl bg-gray-800 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-56 bg-gray-800 rounded animate-pulse" />
            <div className="h-4 w-72 bg-gray-800 rounded animate-pulse" />
          </div>
        </div>
      </div>
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-8">
        <div className="h-4 w-40 bg-gray-800 rounded mb-3 animate-pulse" />
        <div className="h-2.5 bg-gray-800 rounded-full mb-4 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-4 w-24 bg-gray-800 rounded animate-pulse" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <div className="h-10 w-10 rounded-lg bg-gray-800 mb-3 animate-pulse" />
            <div className="h-6 w-16 bg-gray-800 rounded mb-1 animate-pulse" />
            <div className="h-4 w-20 bg-gray-800 rounded animate-pulse" />
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-3">
            <div className="h-5 w-32 bg-gray-800 rounded animate-pulse" />
            <div className="h-3 w-full bg-gray-800 rounded animate-pulse" />
            <div className="h-3 w-3/4 bg-gray-800 rounded animate-pulse" />
            <div className="h-3 w-2/3 bg-gray-800 rounded animate-pulse" />
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-3">
            <div className="h-5 w-24 bg-gray-800 rounded animate-pulse" />
            <div className="h-9 w-full bg-gray-800 rounded animate-pulse" />
            <div className="h-9 w-full bg-gray-800 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
