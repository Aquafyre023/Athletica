"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ScoutDashboard } from "@/components/scout/scout-dashboard";

const PAGE_SIZE = 12;

function ScoutDashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6">
      <div className="h-8 w-64 rounded bg-muted" />
      <div className="flex gap-4">
        <div className="h-10 w-72 rounded bg-muted" />
        <div className="h-10 w-40 rounded bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  );
}

function ScoutDashboardPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();

  const query = searchParams.get("q") ?? "";
  const sport = searchParams.get("sport") ?? "";
  const position = searchParams.get("position") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [athletes, setAthletes] = React.useState<any[]>([]);
  const [totalCount, setTotalCount] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [savedAthleteIds, setSavedAthleteIds] = React.useState<string[]>([]);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/sign-in");
        return;
      }

      const { data: dbUser } = await supabase
        .from("users")
        .select("id, role")
        .eq("id", user.id)
        .single();

      if (!dbUser) {
        router.push("/sign-in");
        return;
      }

      const skip = (page - 1) * PAGE_SIZE;

      let athletesQuery = supabase
        .from("users")
        .select(
          "id, name, avatarUrl, sport, position, team, location, profile:profiles(headline, skills, availability, stats)"
        )
        .eq("role", "ATHLETE")
        .eq("isOnboarded", true)
        .range(skip, skip + PAGE_SIZE - 1)
        .order("createdAt", { ascending: false });

      let countQuery = supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "ATHLETE")
        .eq("isOnboarded", true);

      if (query.trim()) {
        const { data: profileMatches } = await supabase
          .from("profiles")
          .select("userId")
          .or(`headline.ilike.%${query}%,skills.cs.{${query}}`);

        const profileIds = (profileMatches ?? []).map((p) => p.userId);

        const orParts = [
          `name.ilike.%${query}%`,
          `sport.ilike.%${query}%`,
          `team.ilike.%${query}%`,
          `location.ilike.%${query}%`,
        ];
        if (profileIds.length > 0) {
          orParts.push(`id.in.(${profileIds.join(",")})`);
        }

        const orFilter = orParts.join(",");
        athletesQuery = athletesQuery.or(orFilter);
        countQuery = countQuery.or(orFilter);
      }

      if (sport) {
        athletesQuery = athletesQuery.eq("sport", sport);
        countQuery = countQuery.eq("sport", sport);
      }

      if (position) {
        athletesQuery = athletesQuery.eq("position", position);
        countQuery = countQuery.eq("position", position);
      }

      const [{ data: athletes }, { count }, { data: savedRecords }] =
        await Promise.all([
          athletesQuery,
          countQuery,
          supabase
            .from("saved_athletes")
            .select("athleteId")
            .eq("userId", user.id),
        ]);

      if (!alive) return;

      setAthletes(athletes ?? []);
      setTotalCount(count ?? 0);
      setTotalPages(Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)));
      setSavedAthleteIds((savedRecords ?? []).map((r) => r.athleteId));
      setCurrentUserId(user.id);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [supabase, router, query, sport, position, page]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 p-6">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="flex gap-4">
          <div className="h-10 w-72 rounded bg-muted" />
          <div className="h-10 w-40 rounded bg-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <ScoutDashboard
      athletes={athletes}
      totalCount={totalCount}
      totalPages={totalPages}
      currentPage={page}
      savedAthleteIds={savedAthleteIds}
      currentUserId={currentUserId ?? ""}
      initialQuery={query}
      initialSport={sport}
      initialPosition={position}
    />
  );
}

export default function ScoutDashboardPage() {
  return (
    <React.Suspense fallback={<ScoutDashboardSkeleton />}>
      <ScoutDashboardPageInner />
    </React.Suspense>
  );
}
