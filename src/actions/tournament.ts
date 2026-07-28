"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Not authenticated");
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser) throw new Error("User not found");
  return dbUser;
}

export async function createTournament(data: {
  title: string;
  description?: string;
  sport?: string;
  location?: string;
  startTime: Date;
  endTime?: Date;
  prizePool?: string;
  registrationUrl?: string;
  maxParticipants?: number;
  coverImageUrl?: string;
}) {
  try {
    const user = await getCurrentUser();

    const tournament = await prisma.tournament.create({
      data: {
        organizerId: user.id,
        title: data.title,
        description: data.description,
        sport: data.sport,
        location: data.location,
        startTime: data.startTime,
        endTime: data.endTime,
        prizePool: data.prizePool,
        registrationUrl: data.registrationUrl,
        maxParticipants: data.maxParticipants,
        coverImageUrl: data.coverImageUrl,
      },
    });

    revalidatePath("/tournaments");
    return { data: tournament, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to create tournament",
    };
  }
}

export async function registerForTournament(tournamentId: string) {
  try {
    const user = await getCurrentUser();

    const existing = await prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_athleteId: { tournamentId, athleteId: user.id },
      },
    });

    if (existing) {
      return { data: null, error: "Already registered" };
    }

    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!tournament) return { data: null, error: "Tournament not found" };

    if (
      tournament.maxParticipants &&
      tournament._count.registrations >= tournament.maxParticipants
    ) {
      return { data: null, error: "Tournament is full" };
    }

    const registration = await prisma.tournamentRegistration.create({
      data: {
        tournamentId,
        athleteId: user.id,
      },
    });

    await prisma.notification.create({
      data: {
        userId: tournament.organizerId,
        type: "TOURNAMENT_UPDATE",
        title: "New Registration",
        content: `${user.name ?? "Someone"} registered for ${tournament.title}`,
        relatedUserId: user.id,
      },
    });

    revalidatePath(`/tournaments/${tournamentId}`);
    return { data: registration, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to register",
    };
  }
}

export async function unregisterFromTournament(tournamentId: string) {
  try {
    const user = await getCurrentUser();

    await prisma.tournamentRegistration.delete({
      where: {
        tournamentId_athleteId: { tournamentId, athleteId: user.id },
      },
    });

    revalidatePath(`/tournaments/${tournamentId}`);
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to unregister",
    };
  }
}
