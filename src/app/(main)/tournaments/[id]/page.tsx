import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { TournamentDetailClient } from "@/components/tournaments/tournament-detail-client";

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      organizer: {
        select: { id: true, name: true, avatarUrl: true, role: true, sport: true },
      },
      registrations: {
        include: {
          athlete: {
            select: { id: true, name: true, avatarUrl: true, role: true, sport: true },
          },
        },
        orderBy: { registeredAt: "desc" },
      },
    },
  });

  if (!tournament) notFound();

  const isRegistered = tournament.registrations.some(
    (reg: { athleteId: string }) => reg.athleteId === user.id
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <TournamentDetailClient
          tournament={tournament}
          currentUserId={user.id}
          isRegistered={isRegistered}
        />
      </div>
    </div>
  );
}
