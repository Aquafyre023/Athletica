"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TournamentsClient } from "@/components/tournaments/tournaments-client";

function TournamentsSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 rounded bg-muted" />
          <div className="h-11 rounded-lg bg-muted" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TournamentsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();

  const query = searchParams.get("q") ?? "";
  const sport = searchParams.get("sport") ?? "";
  const fromDate = searchParams.get("from") ?? "";
  const toDate = searchParams.get("to") ?? "";

  const [tournaments, setTournaments] = React.useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = React.useState("");
  const [currentUserRole, setCurrentUserRole] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const { data: dbUser } = await supabase
        .from("users")
        .select("id, role")
        .eq("id", user.id)
        .single();

      if (!alive) return;
      if (!dbUser) {
        router.replace("/sign-in");
        return;
      }

      let request = supabase
        .from("tournaments")
        .select("*, organizer:organizerId(id, name, avatarUrl, role)")
        .order("startTime", { ascending: true })
        .range(0, 49);

      if (query.trim()) {
        request = request.or(
          `title.ilike.%${query}%,description.ilike.%${query}%,location.ilike.%${query}%`
        );
      }
      if (sport) {
        request = request.eq("sport", sport);
      }
      if (fromDate) {
        request = request.gte("startTime", new Date(fromDate).toISOString());
      }
      if (toDate) {
        request = request.lte("endTime", new Date(toDate).toISOString());
      }

      const { data: rows } = await request;

      if (!alive) return;

      const list = rows ?? [];
      const ids = list.map((t) => t.id);
      const countMap = new Map<string, number>();

      if (ids.length > 0) {
        const { data: regs } = await supabase
          .from("tournament_registrations")
          .select("tournamentId")
          .in("tournamentId", ids);

        for (const r of regs ?? []) {
          countMap.set(r.tournamentId, (countMap.get(r.tournamentId) ?? 0) + 1);
        }
      }

      if (!alive) return;

      setTournaments(
        list.map((t) => ({
          ...t,
          _count: { registrations: countMap.get(t.id) ?? 0 },
        }))
      );
      setCurrentUserId(user.id);
      setCurrentUserRole(dbUser.role);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [supabase, router, query, sport, fromDate, toDate]);

  if (loading) return <TournamentsSkeleton />;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <TournamentsClient
          tournaments={tournaments}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          initialQuery={query}
          initialSport={sport}
          initialFromDate={fromDate}
          initialToDate={toDate}
        />
      </div>
    </div>
  );
}

export default function TournamentsPage() {
  return (
    <React.Suspense fallback={<TournamentsSkeleton />}>
      <TournamentsInner />
    </React.Suspense>
  );
}
