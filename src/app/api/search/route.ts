import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "all";
  const sport = searchParams.get("sport") || "";
  const role = searchParams.get("role") || "";
  const location = searchParams.get("location") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "20");
  const skip = (page - 1) * pageSize;

  try {
    const results: Record<string, unknown[]> = {};

    const shouldSearchUsers = type === "all" || type === "users";
    const shouldSearchTournaments = type === "all" || type === "tournaments";

    if (shouldSearchUsers) {
      const userWhere: Record<string, unknown> = { isOnboarded: true };

      if (q) {
        userWhere.OR = [
          { name: { contains: q, mode: "insensitive" } },
          { sport: { contains: q, mode: "insensitive" } },
          { team: { contains: q, mode: "insensitive" } },
        ];
      }
      if (sport) userWhere.sport = { contains: sport, mode: "insensitive" };
      if (role) userWhere.role = role;
      if (location) userWhere.location = { contains: location, mode: "insensitive" };

      const users = await prisma.user.findMany({
        where: userWhere,
        include: {
          profile: {
            select: { headline: true, skills: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: type === "all" ? 0 : skip,
        take: type === "all" ? 10 : pageSize,
      });

      results.users = users;
    }

    if (shouldSearchTournaments) {
      const tournamentWhere: Record<string, unknown> = {};

      if (q) {
        tournamentWhere.OR = [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
        ];
      }
      if (sport) tournamentWhere.sport = { contains: sport, mode: "insensitive" };

      const tournaments = await prisma.tournament.findMany({
        where: tournamentWhere,
        include: {
          organizer: {
            select: { id: true, name: true, avatarUrl: true, role: true },
          },
          _count: { select: { registrations: true } },
        },
        orderBy: { startTime: "desc" },
        skip: type === "all" ? 0 : skip,
        take: type === "all" ? 10 : pageSize,
      });

      results.tournaments = tournaments;
    }

    const userCount = shouldSearchUsers
      ? await prisma.user.count({
          where: {
            isOnboarded: true,
            ...(q && {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { sport: { contains: q, mode: "insensitive" } },
                { team: { contains: q, mode: "insensitive" } },
              ],
            }),
            ...(sport && { sport: { contains: sport, mode: "insensitive" } }),
            ...(role && { role: role as never }),
            ...(location && { location: { contains: location, mode: "insensitive" } }),
          },
        })
      : 0;

    const tournamentCount = shouldSearchTournaments
      ? await prisma.tournament.count({
          where: {
            ...(q && {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }),
            ...(sport && { sport: { contains: sport, mode: "insensitive" } }),
          },
        })
      : 0;

    const total = type === "users" ? userCount : type === "tournaments" ? tournamentCount : userCount + tournamentCount;

    return NextResponse.json({
      data: results,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
