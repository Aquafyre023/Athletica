"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  Check,
  Heart,
  MessageCircle,
  Send,
  Briefcase,
  Bell,
  Mail,
  Clock,
  Trophy,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { NotificationWithRelations } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { markAsRead, markAllAsRead } from "@/actions/notification";

interface NotificationsClientProps {
  initialNotifications: NotificationWithRelations[];
  totalCount: number;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  CONNECTION_REQUEST: <UserPlus className="h-5 w-5" />,
  CONNECTION_ACCEPTED: <Check className="h-5 w-5" />,
  POST_LIKE: <Heart className="h-5 w-5" />,
  POST_COMMENT: <MessageCircle className="h-5 w-5" />,
  MESSAGE: <Send className="h-5 w-5" />,
  JOB_APPLICATION: <Briefcase className="h-5 w-5" />,
  JOB_UPDATE: <Briefcase className="h-5 w-5" />,
  MENTION: <Mail className="h-5 w-5" />,
  SYSTEM: <Bell className="h-5 w-5" />,
  TOURNAMENT_UPDATE: <Trophy className="h-5 w-5" />,
};

const TYPE_COLORS: Record<string, string> = {
  CONNECTION_REQUEST: "bg-blue-500/15 text-blue-400",
  CONNECTION_ACCEPTED: "bg-green-500/15 text-green-400",
  POST_LIKE: "bg-red-500/15 text-red-400",
  POST_COMMENT: "bg-yellow-500/15 text-yellow-400",
  MESSAGE: "bg-purple-500/15 text-purple-400",
  JOB_APPLICATION: "bg-indigo-500/15 text-indigo-400",
  JOB_UPDATE: "bg-indigo-500/15 text-indigo-400",
  MENTION: "bg-orange-500/15 text-orange-400",
  SYSTEM: "bg-muted text-muted-foreground",
  TOURNAMENT_UPDATE: "bg-yellow-500/15 text-yellow-400",
};

function groupNotifications(notifications: NotificationWithRelations[]) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const groups: { label: string; items: NotificationWithRelations[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "This Week", items: [] },
    { label: "Earlier", items: [] },
  ];

  for (const n of notifications) {
    const d = new Date(n.createdAt);
    if (d >= today) {
      groups[0].items.push(n);
    } else if (d >= yesterday) {
      groups[1].items.push(n);
    } else if (d >= weekAgo) {
      groups[2].items.push(n);
    } else {
      groups[3].items.push(n);
    }
  }

  return groups.filter((g) => g.items.length > 0);
}

export function NotificationsClient({
  initialNotifications,
  totalCount,
}: NotificationsClientProps) {
  const router = useRouter();
  const [notifications, setNotifications] = React.useState(initialNotifications);
  const [markingAll, setMarkingAll] = React.useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    await markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setMarkingAll(false);
  };

  const handleClick = async (notification: NotificationWithRelations) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, isRead: true } : n
        )
      );
    }
    if (notification.linkUrl) {
      router.push(notification.linkUrl);
    }
  };

  const grouped = groupNotifications(notifications);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground mt-0.5">
              You have {unreadCount} unread notification
              {unreadCount === 1 ? "" : "s"}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            loading={markingAll}
            className="border-border text-muted-foreground hover:bg-secondary"
          >
            <Check className="h-4 w-4 mr-1.5" />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="h-16 w-16 rounded-full bg-card border border-border flex items-center justify-center mb-4">
            <Bell className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No notifications yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            When you get notifications, they&apos;ll show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.label}>
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {group.label}
              </h2>
              <div className="space-y-2">
                {group.items.map((notification) => (
                  <Card
                    key={notification.id}
                    onClick={() => handleClick(notification)}
                    className={`cursor-pointer transition-colors ${
                      notification.isRead
                        ? "bg-card border-border hover:bg-secondary/80"
                        : "bg-primary/5 border-primary/20 hover:bg-primary/10"
                    }`}
                  >
                    <div className="flex items-start gap-3 p-4">
                      {notification.relatedUser ? (
                        <Avatar
                          src={
                            notification.relatedUser.avatarUrl ?? undefined
                          }
                          alt={notification.relatedUser.name ?? "User"}
                          size="sm"
                          fallback={notification.relatedUser.name ?? "U"}
                        />
                      ) : (
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            TYPE_COLORS[notification.type] ??
                            "bg-muted text-muted-foreground"
                          }`}
                        >
                          {TYPE_ICONS[notification.type] ?? (
                            <Bell className="h-4 w-4" />
                          )}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                      <p
                          className={`text-sm ${
                            notification.isRead
                              ? "text-muted-foreground"
                              : "text-foreground font-medium"
                          }`}
                        >
                          {notification.title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                          {notification.content}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNowStrict(
                            new Date(notification.createdAt),
                            { addSuffix: true }
                          )}
                        </span>
                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-blue-500" />
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
