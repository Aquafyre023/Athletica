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

  const body = await request.json();
  const { role, sport, team, location, headline, summary, skills, availability, experience, education, position, height, weight, age, experienceYears } = body;

  try {
    await prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        email: user.email || "",
        name: user.user_metadata?.name || body.name || null,
        role: role || "ATHLETE",
        sport: sport || null,
        position: position || null,
        team: team || null,
        location: location || null,
        height: height || null,
        weight: weight || null,
        age: age ? parseInt(age) : null,
        experience: experienceYears || null,
        isOnboarded: true,
      },
      update: {
        name: user.user_metadata?.name || body.name || undefined,
        role: role || "ATHLETE",
        sport: sport || undefined,
        position: position || undefined,
        team: team || undefined,
        location: location || undefined,
        height: height || undefined,
        weight: weight || undefined,
        age: age ? parseInt(age) : undefined,
        experience: experienceYears || undefined,
        isOnboarded: true,
      },
    });

    await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        headline: headline || null,
        summary: summary || null,
        skills: skills || [],
        availability: availability || "NOT_AVAILABLE",
        experience: experience || undefined,
        education: education || undefined,
      },
      update: {
        headline: headline || undefined,
        summary: summary || undefined,
        skills: skills || undefined,
        availability: availability || undefined,
        experience: experience || undefined,
        education: education || undefined,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile creation error:", error);
    const message = error instanceof Error ? error.message : "Failed to save profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
