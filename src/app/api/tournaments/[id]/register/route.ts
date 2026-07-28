import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
    }

    if (tournament.maxParticipants && tournament._count.registrations >= tournament.maxParticipants) {
      return NextResponse.json(
        { error: "Tournament is full" },
        { status: 400 }
      );
    }

    const existing = await prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_athleteId: {
          tournamentId,
          athleteId: user.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Already registered" },
        { status: 400 }
      );
    }

    const registration = await prisma.tournamentRegistration.create({
      data: {
        tournamentId,
        athleteId: user.id,
      },
    });

    return NextResponse.json({ data: registration }, { status: 201 });
  } catch (error) {
    console.error("Tournament registration error:", error);
    return NextResponse.json(
      { error: "Failed to register for tournament" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const registration = await prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_athleteId: {
          tournamentId,
          athleteId: user.id,
        },
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 }
      );
    }

    await prisma.tournamentRegistration.delete({
      where: { id: registration.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Tournament unregistration error:", error);
    return NextResponse.json(
      { error: "Failed to unregister from tournament" },
      { status: 500 }
    );
  }
}
