"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TournamentCreateClient } from "@/components/tournaments/tournament-create-client";

export default function CreateTournamentPage() {
  const router = useRouter();
  const [userId, setUserId] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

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
      if (dbUser.role !== "TOURNAMENT_ORGANIZER") {
        router.replace("/tournaments");
        return;
      }

      if (!alive) return;
      setUserId(user.id);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 rounded bg-muted" />
            <div className="h-48 rounded-lg bg-muted" />
            <div className="h-72 rounded-lg bg-muted" />
            <div className="h-32 rounded-lg bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <TournamentCreateClient userId={userId} />
      </div>
    </div>
  );
}
