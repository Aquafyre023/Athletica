"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MyTournamentsClient } from "@/components/tournaments/my-tournaments";

function MyTournamentsSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-56 rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-56 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyTournamentsPage() {
  const router = useRouter();
  const [tournaments, setTournaments] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);

      const supabase = createClient();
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
      if (!dbUser || dbUser.role !== "TOURNAMENT_ORGANIZER") {
        router.replace("/tournaments");
        return;
      }

      const { data: rows } = await supabase
        .from("tournaments")
        .select(
          "id, title, description, location, startTime, endTime, sport, maxParticipants, prizePool, registrationUrl, coverImageUrl, createdAt, updatedAt, organizerId"
        )
        .eq("organizerId", user.id)
        .order("createdAt", { ascending: false });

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
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [router]);

  if (loading) return <MyTournamentsSkeleton />;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <MyTournamentsClient tournaments={tournaments} />
      </div>
    </div>
  );
}
