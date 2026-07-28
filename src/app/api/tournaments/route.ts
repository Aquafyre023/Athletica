import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || (dbUser.role !== "TOURNAMENT_ORGANIZER" && dbUser.role !== "COACH")) {
    return NextResponse.json(
      { error: "Only tournament organizers can create tournaments" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const {
    title,
    description,
    location,
    startTime,
    endTime,
    sport,
    maxParticipants,
    prizePool,
    registrationUrl,
    coverImageUrl,
  } = body;

  if (!title || !startTime) {
    return NextResponse.json(
      { error: "Title and start time are required" },
      { status: 400 }
    );
  }

  try {
    const tournament = await prisma.tournament.create({
      data: {
        organizerId: user.id,
        title,
        description: description || null,
        location: location || null,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : null,
        sport: sport || null,
        maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
        prizePool: prizePool || null,
        registrationUrl: registrationUrl || null,
        coverImageUrl: coverImageUrl || null,
      },
      include: {
        organizer: {
          select: { id: true, name: true, avatarUrl: true, role: true },
        },
      },
    });

    return NextResponse.json({ data: tournament }, { status: 201 });
  } catch (error) {
    console.error("Tournament creation error:", error);
    return NextResponse.json(
      { error: "Failed to create tournament" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sport = searchParams.get("sport");
  const q = searchParams.get("q");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = 12;

  try {
    const where: Record<string, unknown> = {};
    if (sport) where.sport = sport;
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ];
    }

    const [tournaments, total] = await Promise.all([
      prisma.tournament.findMany({
        where,
        orderBy: { startTime: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          organizer: {
            select: { id: true, name: true, avatarUrl: true, role: true },
          },
          _count: { select: { registrations: true } },
        },
      }),
      prisma.tournament.count({ where }),
    ]);

    return NextResponse.json({
      data: tournaments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error("Tournament fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tournaments" },
      { status: 500 }
    );
  }
}
