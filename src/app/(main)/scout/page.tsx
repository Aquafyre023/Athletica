import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { ScoutDashboard } from "@/components/scout/scout-dashboard";
import type { SavedAthlete } from "@/types";

const PAGE_SIZE = 12;

interface ScoutPageProps {
  searchParams: Promise<{
    q?: string;
    sport?: string;
    position?: string;
    page?: string;
  }>;
}

export default async function ScoutPage({ searchParams }: ScoutPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const query = params.q ?? "";
  const sport = params.sport ?? "";
  const position = params.position ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const where = {
    role: "ATHLETE" as const,
    isOnboarded: true,
    ...(query.trim()
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { sport: { contains: query, mode: "insensitive" as const } },
            { team: { contains: query, mode: "insensitive" as const } },
            { location: { contains: query, mode: "insensitive" as const } },
            {
              profile: {
                headline: { contains: query, mode: "insensitive" as const },
              },
            },
            {
              profile: {
                skills: { hasSome: [query] },
              },
            },
          ],
        }
      : {}),
    ...(sport ? { sport } : {}),
    ...(position ? { position } : {}),
  };

  const [athletes, total, savedRecords] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        profile: {
          select: {
            headline: true,
            skills: true,
            availability: true,
            stats: true,
          },
        },
      },
      skip,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
    prisma.savedAthlete.findMany({
      where: { userId: user.id },
      select: { athleteId: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <ScoutDashboard
      athletes={athletes}
      totalCount={total}
      totalPages={totalPages}
      currentPage={page}
      savedAthleteIds={savedRecords.map((s: any) => s.athleteId)}
      currentUserId={user.id}
      initialQuery={query}
      initialSport={sport}
      initialPosition={position}
    />
  );
}
