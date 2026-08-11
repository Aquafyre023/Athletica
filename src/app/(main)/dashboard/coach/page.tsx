"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatRelativeTime, formatNumber } from "@/lib/utils";
import {
  Users,
  UserCheck,
  Calendar,
  FileText,
  ShieldCheck,
  ToggleLeft,
  Search,
  ArrowRight,
  Clock,
  Award,
  Briefcase,
} from "lucide-react";

export default function CoachDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [totalConnections, setTotalConnections] = useState(0);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [athletesConnected, setAthletesConnected] = useState<any[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [availability, setAvailability] = useState("NOT_AVAILABLE");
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
        profileRes,
        followersRes,
        connectionsAsRequesterRes,
        connectionsAsReceiverRes,
        recentPostsRes,
        upcomingEventsRes,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("availability,certifications")
          .eq("userId", userId)
          .maybeSingle(),
        supabase
          .from("connections")
          .select("*", { count: "exact", head: true })
          .eq("receiverId", userId)
          .eq("status", "ACCEPTED"),
        supabase
          .from("connections")
          .select("receiverId")
          .eq("requesterId", userId)
          .eq("status", "ACCEPTED"),
        supabase
          .from("connections")
          .select("requesterId")
          .eq("receiverId", userId)
          .eq("status", "ACCEPTED"),
        supabase
          .from("posts")
          .select("id,content,createdAt")
          .eq("authorId", userId)
          .order("createdAt", { ascending: false })
          .limit(5),
        supabase
          .from("events")
          .select("id,title,location,startTime")
          .eq("creatorId", userId)
          .gte("startTime", new Date().toISOString())
          .order("startTime", { ascending: true })
          .limit(5),
      ]);

      if (!alive) return;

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

        const countMap = new Map(countRows.map((c) => [c.postId, c]));

        recentPosts = recentPosts.map((post: any) => ({
          ...post,
          _count: {
            likes: countMap.get(post.id)?.likes ?? 0,
            comments: countMap.get(post.id)?.comments ?? 0,
          },
        }));
      }

      const connectedIds = [
        ...(connectionsAsRequesterRes.data ?? []).map((c: any) => c.receiverId),
        ...(connectionsAsReceiverRes.data ?? []).map((c: any) => c.requesterId),
      ];

      let athletesConnected: any[] = [];
      if (connectedIds.length > 0) {
        const { data } = await supabase
          .from("users")
          .select(
            "id,name,avatarUrl,sport,position,profile:userId(id,headline,availability,skills)"
          )
          .in("id", connectedIds)
          .eq("role", "ATHLETE")
          .eq("isOnboarded", true)
          .order("updatedAt", { ascending: false })
          .limit(10);
        athletesConnected = data ?? [];
      }

      if (!alive) return;

      setUser(user);
      setFollowersCount(followersRes.count ?? 0);
      setTotalConnections(
        (connectionsAsRequesterRes.data?.length ?? 0) +
          (connectionsAsReceiverRes.data?.length ?? 0)
      );
      setRecentPosts(recentPosts);
      setAthletesConnected(athletesConnected);
      setUpcomingEvents(upcomingEventsRes.data ?? []);
      setCertifications(profileRes.data?.certifications ?? []);
      setAvailability(profileRes.data?.availability ?? "NOT_AVAILABLE");
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton />;

  const availabilityConfig: Record<string, { label: string; color: string; dotColor: string }> = {
    OPEN_TO_WORK: {
      label: "Open to Work",
      color: "text-green-400 bg-green-500/10",
      dotColor: "bg-green-400",
    },
    OPEN_TO_CONNECT: {
      label: "Open to Connect",
      color: "text-yellow-400 bg-yellow-500/10",
      dotColor: "bg-yellow-400",
    },
    NOT_AVAILABLE: {
      label: "Not Available",
      color: "text-gray-400 bg-gray-500/10",
      dotColor: "bg-gray-400",
    },
  };

  const avail = availabilityConfig[availability];

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shrink-0">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Coach Dashboard</h1>
            <p className="text-sm text-gray-400">
              Manage your athletes and training sessions
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Athletes Connected",
            value: athletesConnected.length,
            icon: UserCheck,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
          },
          {
            label: "Followers",
            value: followersCount,
            icon: Users,
            color: "text-purple-400",
            bg: "bg-purple-500/10",
          },
          {
            label: "Upcoming Events",
            value: upcomingEvents.length,
            icon: Calendar,
            color: "text-green-400",
            bg: "bg-green-500/10",
          },
          {
            label: "Total Connections",
            value: totalConnections,
            icon: Briefcase,
            color: "text-amber-400",
            bg: "bg-amber-500/10",
          },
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
              <p className="text-2xl font-bold text-white">
                {formatNumber(stat.value)}
              </p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800">
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Athletes Following
              </h2>
              <Link
                href="/search"
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                Find more
              </Link>
            </div>
            {athletesConnected.length > 0 ? (
              <div className="divide-y divide-gray-800">
                {athletesConnected.map((athlete: any) => (
                  <Link
                    key={athlete.id}
                    href={`/profile/${athlete.id}`}
                    className="px-6 py-4 flex items-center gap-4 hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-full bg-gray-700 flex items-center justify-center shrink-0 overflow-hidden">
                      {athlete.avatarUrl ? (
                        <img
                          src={athlete.avatarUrl}
                          alt={athlete.name ?? ""}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-300">
                          {(athlete.name ?? "?")[0]}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {athlete.name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {athlete.sport}
                        {athlete.position ? ` · ${athlete.position}` : ""}
                        {athlete.profile?.headline
                          ? ` — ${athlete.profile.headline}`
                          : ""}
                      </p>
                    </div>
                    {athlete.profile?.availability && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          athlete.profile.availability === "OPEN_TO_WORK"
                            ? "text-green-400 bg-green-500/10"
                            : athlete.profile.availability === "OPEN_TO_CONNECT"
                              ? "text-yellow-400 bg-yellow-500/10"
                              : "text-gray-400 bg-gray-500/10"
                        }`}
                      >
                        {athlete.profile.availability === "OPEN_TO_WORK"
                          ? "Open"
                          : athlete.profile.availability === "OPEN_TO_CONNECT"
                            ? "Connect"
                            : "N/A"}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <Users className="h-10 w-10 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-3">
                  No athletes connected yet.
                </p>
                <Link
                  href="/search"
                  className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                >
                  <Search className="h-3.5 w-3.5" />
                  Find athletes
                </Link>
              </div>
            )}
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800">
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Your Posts</h2>
              <Link
                href="/feed"
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                View feed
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
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <FileText className="h-10 w-10 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-3">
                  No posts yet. Share your coaching insights!
                </p>
                <Link
                  href="/feed"
                  className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                >
                  Create a post
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">
              Availability Status
            </h3>
            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${avail.color}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${avail.dotColor} animate-pulse`} />
              <span className="text-sm font-medium">{avail.label}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Update in your profile settings to let athletes know your status.
            </p>
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">
              Certifications
            </h3>
            {certifications.length > 0 ? (
              <div className="space-y-2">
                {certifications.map((cert: any) => (
                  <div
                    key={cert}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-gray-800/50 border border-gray-800"
                  >
                    <ShieldCheck className="h-4 w-4 text-green-400 shrink-0" />
                    <span className="text-sm text-gray-300">{cert}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <Award className="h-8 w-8 text-gray-700 mx-auto mb-2" />
                <p className="text-xs text-gray-500">
                  No certifications added yet.
                </p>
              </div>
            )}
          </div>

          {upcomingEvents.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">
                Training Sessions
              </h3>
              <div className="space-y-3">
                {upcomingEvents.map((event: any) => (
                  <Link
                    key={event.id}
                    href="/events"
                    className="block p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <p className="text-sm font-medium text-white truncate">
                      {event.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Clock className="h-3 w-3 text-gray-500" />
                      <p className="text-xs text-gray-400">
                        {new Date(event.startTime).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    {event.location && (
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {event.location}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <div className="space-y-2">
              {[
                { label: "Find Athletes", href: "/search", icon: Search },
                { label: "My Events", href: "/events", icon: Calendar },
                { label: "Post Update", href: "/feed", icon: FileText },
                { label: "Edit Profile", href: `/profile/${user.id}`, icon: Award },
                { label: "Settings", href: "/settings", icon: Briefcase },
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
