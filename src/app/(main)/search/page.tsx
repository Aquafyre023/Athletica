"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SearchClient } from "@/components/search/search-client";
import type { User, Profile, JobWithPoster, TournamentWithOrganizer } from "@/types";

type SearchResultUser = User & {
  profile: Pick<Profile, "headline" | "skills"> | null;
};

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="space-y-6">
          <div className="h-12 rounded-lg border border-border bg-card animate-pulse" />
          <div className="h-40 rounded-xl border border-border bg-card animate-pulse" />
          <div className="h-24 rounded-xl border border-border bg-card animate-pulse" />
          <div className="h-24 rounded-xl border border-border bg-card animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [supabase] = React.useState(() => createClient());

  const query = searchParams.get("q") ?? "";
  const tab = searchParams.get("tab") ?? "all";
  const sportFilter = searchParams.get("sport") ?? "";
  const roleFilter = searchParams.get("role") ?? "";
  const locationFilter = searchParams.get("location") ?? "";
  const queryKey = `${query}|${sportFilter}|${roleFilter}|${locationFilter}`;

  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  const [peopleResults, setPeopleResults] = React.useState<SearchResultUser[]>([]);
  const [jobResults, setJobResults] = React.useState<JobWithPoster[]>([]);
  const [tournamentResults, setTournamentResults] = React.useState<TournamentWithOrganizer[]>([]);
  const [totalCounts, setTotalCounts] = React.useState({
    people: 0,
    jobs: 0,
    tournaments: 0,
  });
  const loading = loadedKey !== queryKey;

  React.useEffect(() => {
    let alive = true;

    (async () => {
      if (!query.trim()) {
        if (!alive) return;
        setPeopleResults([]);
        setJobResults([]);
        setTournamentResults([]);
        setTotalCounts({ people: 0, jobs: 0, tournaments: 0 });
        setLoadedKey(queryKey);
        return;
      }

      const [people, jobs, tournaments] = await Promise.all([
        searchPeople(supabase, query, sportFilter, roleFilter, locationFilter),
        searchJobs(supabase, query, sportFilter, locationFilter),
        searchTournaments(supabase, query, sportFilter, locationFilter),
      ]);

      if (!alive) return;
      setPeopleResults(people.results);
      setJobResults(jobs.results);
      setTournamentResults(tournaments.results);
      setTotalCounts({
        people: people.count,
        jobs: jobs.count,
        tournaments: tournaments.count,
      });
      setLoadedKey(queryKey);
    })();

    return () => {
      alive = false;
    };
  }, [query, sportFilter, roleFilter, locationFilter, queryKey, supabase]);

  if (loading) {
    return <SearchPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <SearchClient
          initialQuery={query}
          initialTab={tab}
          peopleResults={peopleResults}
          jobResults={jobResults}
          tournamentResults={tournamentResults}
          totalCounts={totalCounts}
          initialSport={sportFilter}
          initialRole={roleFilter}
          initialLocation={locationFilter}
        />
      </div>
    </div>
  );
}

async function searchPeople(
  supabase: ReturnType<typeof createClient>,
  query: string,
  sport: string,
  role: string,
  location: string
) {
  const { data: profileMatches } = await supabase
    .from("profiles")
    .select("userId")
    .or(`headline.ilike.%${query}%,skills.cs.{${query}}`);

  const profileIds = (profileMatches ?? []).map((p) => p.userId);

  const orParts = [
    `name.ilike.%${query}%`,
    `sport.ilike.%${query}%`,
    `team.ilike.%${query}%`,
  ];
  if (profileIds.length > 0) {
    orParts.push(`id.in.(${profileIds.join(",")})`);
  }

  let builder = supabase
    .from("users")
    .select(
      "id, name, avatarUrl, role, sport, team, location, profile:profiles(headline, skills)",
      { count: "exact" }
    )
    .eq("isOnboarded", true)
    .or(orParts.join(","))
    .order("createdAt", { ascending: false })
    .limit(20);

  if (sport) builder = builder.eq("sport", sport);
  if (role) builder = builder.eq("role", role);
  if (location) builder = builder.ilike("location", `%${location}%`);

  const { data, count } = await builder;
  return {
    results: (data ?? []) as unknown as SearchResultUser[],
    count: count ?? 0,
  };
}

async function searchJobs(
  supabase: ReturnType<typeof createClient>,
  query: string,
  sport: string,
  location: string
) {
  const orParts = [
    `title.ilike.%${query}%`,
    `description.ilike.%${query}%`,
    `company.ilike.%${query}%`,
    `sport.ilike.%${query}%`,
  ];

  let builder = supabase
    .from("jobs")
    .select(
      "id, title, company, location, type, category, salaryMin, salaryMax, createdAt, poster:posterId(id, name, avatarUrl, role, team)",
      { count: "exact" }
    )
    .eq("isActive", true)
    .or(orParts.join(","))
    .order("createdAt", { ascending: false })
    .limit(20);

  if (sport) builder = builder.eq("sport", sport);
  if (location) builder = builder.ilike("location", `%${location}%`);

  const { data, count } = await builder;
  const rows = data ?? [];

  const jobIds = rows.map((j) => j.id);
  const applicationCounts: Record<string, number> = {};
  if (jobIds.length > 0) {
    const { data: appCounts } = await supabase
      .from("job_applications")
      .select("jobId,count")
      .in("jobId", jobIds);
    for (const row of appCounts ?? []) {
      applicationCounts[row.jobId] = row.count;
    }
  }

  return {
    results: rows.map((j) => ({
      ...j,
      _count: { applications: applicationCounts[j.id] ?? 0 },
    })) as unknown as JobWithPoster[],
    count: count ?? 0,
  };
}

async function searchTournaments(
  supabase: ReturnType<typeof createClient>,
  query: string,
  sport: string,
  location: string
) {
  const orParts = [
    `title.ilike.%${query}%`,
    `description.ilike.%${query}%`,
    `location.ilike.%${query}%`,
    `sport.ilike.%${query}%`,
  ];

  let builder = supabase
    .from("tournaments")
    .select(
      "id, title, sport, location, startTime, organizer:organizerId(id, name, avatarUrl, role)",
      { count: "exact" }
    )
    .or(orParts.join(","))
    .order("startTime", { ascending: true })
    .limit(20);

  if (sport) builder = builder.eq("sport", sport);
  if (location) builder = builder.ilike("location", `%${location}%`);

  const { data, count } = await builder;
  const rows = data ?? [];

  const tournamentIds = rows.map((t) => t.id);
  const registrationCounts: Record<string, number> = {};
  if (tournamentIds.length > 0) {
    const { data: regCounts } = await supabase
      .from("tournament_registrations")
      .select("tournamentId,count")
      .in("tournamentId", tournamentIds);
    for (const row of regCounts ?? []) {
      registrationCounts[row.tournamentId] = row.count;
    }
  }

  return {
    results: rows.map((t) => ({
      ...t,
      _count: { registrations: registrationCounts[t.id] ?? 0 },
    })) as unknown as TournamentWithOrganizer[],
    count: count ?? 0,
  };
}
