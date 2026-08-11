"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { NotificationsClient } from "@/components/notifications/notifications-client";
import type { NotificationWithRelations } from "@/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = React.useState<
    NotificationWithRelations[]
  >([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;
    const supabase = createClient();

    supabase
      .from("notifications")
      .select("*, relatedUser:relatedUserId(id,name,avatarUrl)")
      .order("createdAt", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!alive) return;
        if (data) {
          setNotifications(data as NotificationWithRelations[]);
        }
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <div className="space-y-6">
            <div className="h-8 w-48 bg-muted rounded-md animate-pulse" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <NotificationsClient
          initialNotifications={notifications}
          totalCount={notifications.length}
        />
      </div>
    </div>
  );
}
