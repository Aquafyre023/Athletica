"use client";

import * as React from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TournamentDetailClient } from "@/components/tournaments/tournament-detail-client";

export default function TournamentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [tournament, setTournament] = React.useState<any | null>(null);
  const [currentUserId, setCurrentUserId] = React.useState("");
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const { data: row, error } = await supabase
        .from("tournaments")
        .select(
          "*, organizer:organizerId(id, name, avatarUrl, role, sport), registrations:tournament_registrations(athlete:athleteId(id, name, avatarUrl, role, sport))"
        )
        .eq("id", id)
        .single();

      if (!alive) return;
      if (error || !row) {
        setNotFoundState(true);
        setLoading(false);
        return;
      }

      const registrations = [...(row.registrations ?? [])].sort(
        (a, b) =>
          new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
      );

      if (!alive) return;

      setTournament({ ...row, registrations });
      setCurrentUserId(user.id);
      setIsRegistered(registrations.some((r) => r.athleteId === user.id));
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [id, router]);

  if (notFoundState) notFound();

  if (loading || !tournament) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="h-48 sm:h-64 rounded-xl bg-muted" />
            <div className="h-40 rounded-lg bg-muted" />
            <div className="h-40 rounded-lg bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <TournamentDetailClient
          tournament={tournament}
          currentUserId={currentUserId}
          isRegistered={isRegistered}
        />
      </div>
    </div>
  );
}
