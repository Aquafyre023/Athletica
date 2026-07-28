import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  Users,
  FileText,
  Link2,
  Eye,
  Trophy,
  UserPlus,
  Calendar,
  BarChart3,
  Settings,
  ArrowRight,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { formatRelativeTime, formatNumber } from "@/lib/utils";

const ROLE_LABELS: Record<string, string> = {
  ATHLETE: "Athlete",
  COACH: "Coach",
  SCOUT: "Scout",
  TOURNAMENT_ORGANIZER: "Tournament Organizer",
};

const ROLE_COLORS: Record<string, string> = {
  ATHLETE: "text-blue-400 bg-blue-500/10",
  COACH: "text-purple-400 bg-purple-500/10",
  SCOUT: "text-green-400 bg-green-500/10",
  TOURNAMENT_ORGANIZER: "text-amber-400 bg-amber-500/10",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      role: true,
      sport: true,
      subscriptionTier: true,
    },
  });

  if (!dbUser) redirect("/sign-in");

  if (dbUser.role === "SCOUT") {
    redirect("/dashboard/scout");
  }

  const [
    followersCount,
    followingCount,
    postsCount,
    recentPosts,
    recentNotifications,
    upcomingEvents,
    connectionsCount,
  ] = await Promise.all([
    prisma.connection.count({
      where: { receiverId: user.id, status: "ACCEPTED" },
    }),
    prisma.connection.count({
      where: { requesterId: user.id, status: "ACCEPTED" },
    }),
    prisma.post.count({ where: { authorId: user.id } }),
    prisma.post.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        relatedUser: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    }),
    prisma.event.findMany({
      where: {
        startTime: { gte: new Date() },
      },
      orderBy: { startTime: "asc" },
      take: 5,
    }),
    prisma.connection.count({
      where: {
        OR: [{ requesterId: user.id }, { receiverId: user.id }],
        status: "ACCEPTED",
      },
    }),
  ]);

  const profileViews = Math.floor(followersCount * 2.3 + postsCount * 1.5);
  const roleLabel = ROLE_LABELS[dbUser.role] ?? dbUser.role;
  const roleColor = ROLE_COLORS[dbUser.role] ?? "text-gray-400 bg-gray-500/10";

  const statCards = [
    {
      label: "Followers",
      value: followersCount,
      icon: Users,
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
    },
    {
      label: "Posts",
      value: postsCount,
      icon: FileText,
      color: "text-purple-400",
      bgColor: "bg-purple-500/10",
    },
    {
      label: "Connections",
      value: connectionsCount,
      icon: Link2,
      color: "text-green-400",
      bgColor: "bg-green-500/10",
    },
    {
      label: "Profile Views",
      value: profileViews,
      icon: Eye,
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
    },
  ];

  const quickActions = (() => {
    switch (dbUser.role) {
      case "ATHLETE":
        return [
          { label: "Edit Profile", href: `/profile/${user.id}`, icon: Settings },
          { label: "Find Tournaments", href: "/tournaments", icon: Trophy },
          { label: "Grow Network", href: "/network", icon: UserPlus },
          { label: "View Feed", href: "/feed", icon: Zap },
        ];
      case "COACH":
        return [
          { label: "Find Athletes", href: "/search", icon: UserPlus },
          { label: "My Events", href: "/events", icon: Calendar },
          { label: "Post Update", href: "/feed", icon: FileText },
          { label: "Settings", href: "/settings", icon: Settings },
        ];
      case "TOURNAMENT_ORGANIZER":
        return [
          { label: "Create Tournament", href: "/tournaments", icon: Trophy },
          { label: "Manage Events", href: "/events", icon: Calendar },
          { label: "View Feed", href: "/feed", icon: Zap },
          { label: "Settings", href: "/settings", icon: Settings },
        ];
      default:
        return [
          { label: "View Feed", href: "/feed", icon: Zap },
          { label: "Settings", href: "/settings", icon: Settings },
        ];
    }
  })();

  const NOTIFICATION_ICONS: Record<string, string> = {
    CONNECTION_REQUEST: "🔗",
    CONNECTION_ACCEPTED: "✅",
    POST_LIKE: "❤️",
    POST_COMMENT: "💬",
    MESSAGE: "✉️",
    JOB_APPLICATION: "📋",
    JOB_UPDATE: "💼",
    MENTION: "@",
    SYSTEM: "🔔",
    TOURNAMENT_UPDATE: "🏆",
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shrink-0">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {dbUser.name ?? "there"}
            </h1>
            <p className="text-sm text-gray-400">
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium mr-1 ${roleColor}`}>
                {roleLabel}
              </span>
              Here&apos;s your overview
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`h-10 w-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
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
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            </div>
            <div className="divide-y divide-gray-800">
              {recentNotifications.length > 0 ? (
                recentNotifications.map((notif: any) => (
                  <div
                    key={notif.id}
                    className="px-6 py-3.5 flex items-start gap-3 hover:bg-gray-800/50 transition-colors"
                  >
                    <span className="text-lg mt-0.5 shrink-0">
                      {NOTIFICATION_ICONS[notif.type] ?? "🔔"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">
                        <span className="font-medium">
                          {notif.relatedUser?.name ?? "Someone"}
                        </span>{" "}
                        {notif.content}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatRelativeTime(notif.createdAt)}
                      </p>
                    </div>
                    {notif.linkUrl && (
                      <Link
                        href={notif.linkUrl}
                        className="text-xs text-blue-400 hover:text-blue-300 shrink-0 mt-0.5"
                      >
                        View
                      </Link>
                    )}
                  </div>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="text-gray-500 text-sm">
                    No recent activity. Start connecting!
                  </p>
                </div>
              )}
            </div>
          </div>

          {recentPosts.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800">
                <h2 className="text-lg font-semibold text-white">Your Recent Posts</h2>
              </div>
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
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {quickActions.map((action) => {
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

          {upcomingEvents.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">
                Upcoming Events
              </h3>
              <div className="space-y-3">
                {upcomingEvents.map((event: any) => (
                  <Link
                    key={event.id}
                    href={`/events`}
                    className="block p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <p className="text-sm font-medium text-white truncate">
                      {event.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(event.startTime).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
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
            <h3 className="text-sm font-semibold text-white mb-3">
              Network Summary
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Followers</span>
                <span className="text-sm font-medium text-white">
                  {formatNumber(followersCount)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Following</span>
                <span className="text-sm font-medium text-white">
                  {formatNumber(followingCount)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Connections</span>
                <span className="text-sm font-medium text-white">
                  {formatNumber(connectionsCount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
