"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { NetworkClient } from "@/components/network/network-client";

const USER_SELECT = "id, name, avatarUrl, role, sport, team, location";
const CONNECTION_SELECT = `id, status, requesterId, receiverId, requester:requesterId(${USER_SELECT}), receiver:receiverId(${USER_SELECT})`;

function safeUser(row: unknown, fallbackId: string) {
  if (row && typeof row === "object" && (row as { id?: string }).id) {
    return row;
  }
  return {
    id: fallbackId,
    name: null,
    avatarUrl: null,
    role: "",
    sport: null,
    team: null,
    location: null,
  };
}

export default function NetworkPage() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [connections, setConnections] = React.useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = React.useState<any[]>([]);
  const [suggestions, setSuggestions] = React.useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = React.useState<string>("");

  React.useEffect(() => {
    let alive = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const me = user.id;
      const connFilter = `requesterId.eq.${me},receiverId.eq.${me}`;

      const [connectionsRes, pendingRes] = await Promise.all([
        supabase
          .from("connections")
          .select(CONNECTION_SELECT)
          .or(connFilter)
          .eq("status", "ACCEPTED")
          .order("updatedAt", { ascending: false }),
        supabase
          .from("connections")
          .select(CONNECTION_SELECT)
          .eq("receiverId", me)
          .eq("status", "PENDING")
          .order("createdAt", { ascending: false }),
      ]);
      if (!alive) return;

      const connectionsData = (connectionsRes.data ?? []).map((c: any) => ({
        ...c,
        requester: safeUser(c.requester, c.requesterId),
        receiver: safeUser(c.receiver, c.receiverId),
      }));
      const pendingData = (pendingRes.data ?? []).map((c: any) => ({
        ...c,
        requester: safeUser(c.requester, c.requesterId),
        receiver: safeUser(c.receiver, c.receiverId),
      }));

      const { data: myConnections } = await supabase
        .from("connections")
        .select("requesterId, receiverId")
        .or(connFilter);
      if (!alive) return;

      const partnerIds = new Set<string>();
      (myConnections ?? []).forEach((c: any) => {
        if (c.requesterId !== me) partnerIds.add(c.requesterId);
        if (c.receiverId !== me) partnerIds.add(c.receiverId);
      });

      const { data: candidates } = await supabase
        .from("users")
        .select(
          "id, name, avatarUrl, role, sport, team, location, profile:profiles(headline, skills)"
        )
        .eq("isOnboarded", true)
        .order("createdAt", { ascending: false })
        .limit(40);
      if (!alive) return;

      const filtered = (candidates ?? [])
        .filter((u: any) => u.id !== me && !partnerIds.has(u.id))
        .map((u: any) => ({ ...u, profile: u.profile ?? null }))
        .slice(0, 20);

      const suggestionIds = filtered.map((u: any) => u.id);
      let sentCounts: Record<string, number> = {};
      if (suggestionIds.length > 0) {
        const { data: sent } = await supabase
          .from("connections")
          .select("requesterId")
          .in("requesterId", suggestionIds)
          .eq("status", "ACCEPTED");
        if (!alive) return;
        sentCounts = {};
        (sent ?? []).forEach((c: any) => {
          sentCounts[c.requesterId] = (sentCounts[c.requesterId] ?? 0) + 1;
        });
      }

      const suggestionsData = filtered.map((u: any) => ({
        ...u,
        _count: { sentConnections: sentCounts[u.id] ?? 0 },
      }));

      setConnections(connectionsData);
      setPendingRequests(pendingData);
      setSuggestions(suggestionsData);
      setCurrentUserId(me);
      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, [router, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          <div className="h-4 w-72 bg-muted rounded mt-2 animate-pulse" />
          <div className="mt-6 space-y-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <NetworkClient
          connections={connections}
          pendingRequests={pendingRequests}
          suggestions={suggestions}
          currentUserId={currentUserId}
        />
      </div>
    </div>
  );
}
