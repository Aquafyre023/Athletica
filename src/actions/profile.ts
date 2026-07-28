"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type { UpdateProfileInput, UserSearchParams, PaginatedResponse } from "@/types";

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

export async function getProfile(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new Error("User not found");
    return { data: user, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch profile",
    };
  }
}

export async function updateProfile(data: UpdateProfileInput) {
  try {
    const user = await getCurrentUser();

    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        headline: data.headline,
        summary: data.summary,
        experience: data.experience ?? undefined,
        education: data.education ?? undefined,
        skills: data.skills ?? [],
        achievements: data.achievements ?? [],
        stats: (data.stats as any) ?? undefined,
        certifications: data.certifications ?? [],
        languages: data.languages ?? [],
        socialLinks: (data.socialLinks as any) ?? undefined,
        availability: data.availability ?? "NOT_AVAILABLE",
      },
      update: {
        headline: data.headline,
        summary: data.summary,
        experience: data.experience ?? undefined,
        education: data.education ?? undefined,
        skills: data.skills ?? undefined,
        achievements: data.achievements ?? undefined,
        stats: (data.stats as any) ?? undefined,
        certifications: data.certifications ?? undefined,
        languages: data.languages ?? undefined,
        socialLinks: (data.socialLinks as any) ?? undefined,
        availability: data.availability,
      },
    });

    revalidatePath("/profile");
    return { data: profile, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to update profile",
    };
  }
}

export async function updateUser(data: {
  name?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  bio?: string;
  sport?: string;
  team?: string;
  location?: string;
  website?: string;
  position?: string;
  height?: string;
  weight?: string;
}) {
  try {
    const user = await getCurrentUser();

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        avatarUrl: data.avatarUrl,
        coverImageUrl: data.coverImageUrl,
        bio: data.bio,
        sport: data.sport,
        team: data.team,
        location: data.location,
        website: data.website,
        position: data.position,
        height: data.height,
        weight: data.weight,
      },
    });

    revalidatePath("/profile");
    return { data: updated, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to update user",
    };
  }
}

export async function searchUsers(params: UserSearchParams) {
  try {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 10;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};

    if (params.query) {
      where.OR = [
        { name: { contains: params.query, mode: "insensitive" } },
        { email: { contains: params.query, mode: "insensitive" } },
      ];
    }

    if (params.role) where.role = params.role;
    if (params.sport) where.sport = { contains: params.sport, mode: "insensitive" };
    if (params.location) where.location = { contains: params.location, mode: "insensitive" };

    if (params.availability) {
      where.profile = { availability: params.availability };
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          profile: {
            select: { headline: true, skills: true },
          },
        },
        orderBy: { name: "asc" },
        skip,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: skip + users.length < total,
      error: null,
    };
  } catch (error) {
    return {
      data: [],
      total: 0,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 10,
      totalPages: 0,
      hasMore: false,
      error: error instanceof Error ? error.message : "Failed to search users",
    };
  }
}
