import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { TournamentsClient } from "@/components/tournaments/tournaments-client";

export default async function TournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sport?: string; from?: string; to?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const params = await searchParams;
  const query = params.q ?? "";
  const sport = params.sport ?? "";
  const fromDate = params.from ?? "";
  const toDate = params.to ?? "";

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, role: true, name: true },
  });

  if (!dbUser) redirect("/sign-in");

  const where: Record<string, unknown> = {};

  if (query.trim()) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { location: { contains: query, mode: "insensitive" } },
    ];
  }

  if (sport) {
    where.sport = sport;
  }

  if (fromDate) {
    where.startTime = { ...(where.startTime as object), gte: new Date(fromDate) };
  }

  if (toDate) {
    where.endTime = { ...(where.endTime as object), lte: new Date(toDate) };
  }

  const tournaments = await prisma.tournament.findMany({
    where,
    include: {
      organizer: {
        select: { id: true, name: true, avatarUrl: true, role: true },
      },
      _count: {
        select: { registrations: true },
      },
    },
    orderBy: { startTime: "asc" },
    take: 50,
  });

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <TournamentsClient
          tournaments={tournaments}
          currentUserId={user.id}
          currentUserRole={dbUser.role}
          initialQuery={query}
          initialSport={sport}
          initialFromDate={fromDate}
          initialToDate={toDate}
        />
      </div>
    </div>
  );
}
