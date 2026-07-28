import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { SearchClient } from "@/components/search/search-client";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    tab?: string;
    sport?: string;
    role?: string;
    location?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const query = params.q ?? "";
  const tab = params.tab ?? "all";
  const sportFilter = params.sport ?? "";
  const roleFilter = params.role ?? "";
  const locationFilter = params.location ?? "";

  let peopleResults: Awaited<ReturnType<typeof searchPeople>> = [];
  let jobResults: Awaited<ReturnType<typeof searchJobs>> = [];
  let tournamentResults: Awaited<ReturnType<typeof searchTournaments>> = [];
  const totalCounts = { people: 0, jobs: 0, tournaments: 0 };

  if (query.trim()) {
    const [people, jobs, tournaments, peopleCount, jobsCount, tournamentCount] =
      await Promise.all([
        searchPeople(query, sportFilter, roleFilter, locationFilter),
        searchJobs(query, sportFilter, locationFilter),
        searchTournaments(query, sportFilter, locationFilter),
        prisma.user.count({
          where: {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { sport: { contains: query, mode: "insensitive" } },
              { team: { contains: query, mode: "insensitive" } },
              {
                profile: {
                  headline: { contains: query, mode: "insensitive" },
                },
              },
            ],
            isOnboarded: true,
          },
        }),
        prisma.job.count({
          where: {
            isActive: true,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
              { company: { contains: query, mode: "insensitive" } },
            ],
          },
        }),
        prisma.tournament.count({
          where: {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
              { location: { contains: query, mode: "insensitive" } },
            ],
          },
        }),
      ]);

    peopleResults = people;
    jobResults = jobs;
    tournamentResults = tournaments;
    totalCounts.people = peopleCount;
    totalCounts.jobs = jobsCount;
    totalCounts.tournaments = tournamentCount;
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
  query: string,
  sport?: string,
  role?: string,
  location?: string
) {
  const where: Record<string, unknown> = {
    isOnboarded: true,
    OR: [
      { name: { contains: query, mode: "insensitive" } },
      { sport: { contains: query, mode: "insensitive" } },
      { team: { contains: query, mode: "insensitive" } },
      {
        profile: { headline: { contains: query, mode: "insensitive" } },
      },
      { profile: { skills: { hasSome: [query] } } },
    ],
  };

  if (sport) where.sport = sport;
  if (role) where.role = role;
  if (location) where.location = { contains: location, mode: "insensitive" };

  return prisma.user.findMany({
    where,
    include: {
      profile: { select: { headline: true, skills: true } },
    },
    take: 20,
    orderBy: { createdAt: "desc" },
  });
}

async function searchJobs(
  query: string,
  sport?: string,
  location?: string
) {
  const where: Record<string, unknown> = {
    isActive: true,
    OR: [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { company: { contains: query, mode: "insensitive" } },
      { sport: { contains: query, mode: "insensitive" } },
    ],
  };

  if (sport) where.sport = sport;
  if (location) where.location = { contains: location, mode: "insensitive" };

  return prisma.job.findMany({
    where,
    include: {
      poster: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          role: true,
          team: true,
        },
      },
      _count: { select: { applications: true } },
    },
    take: 20,
    orderBy: { createdAt: "desc" },
  });
}

async function searchTournaments(
  query: string,
  sport?: string,
  location?: string
) {
  const where: Record<string, unknown> = {
    OR: [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { location: { contains: query, mode: "insensitive" } },
      { sport: { contains: query, mode: "insensitive" } },
    ],
  };

  if (sport) where.sport = sport;
  if (location) where.location = { contains: location, mode: "insensitive" };

  return prisma.tournament.findMany({
    where,
    include: {
      organizer: {
        select: { id: true, name: true, avatarUrl: true, role: true },
      },
      _count: { select: { registrations: true } },
    },
    take: 20,
    orderBy: { startTime: "asc" },
  });
}
