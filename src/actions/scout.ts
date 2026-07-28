"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function toggleSaveAthlete(
  athleteId: string
): Promise<{ saved: boolean; error: string | null }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { saved: false, error: "Not authenticated" };

    const existing = await prisma.savedAthlete.findUnique({
      where: {
        userId_athleteId: {
          userId: user.id,
          athleteId,
        },
      },
    });

    if (existing) {
      await prisma.savedAthlete.delete({
        where: { id: existing.id },
      });
      revalidatePath("/scout");
      return { saved: false, error: null };
    }

    await prisma.savedAthlete.create({
      data: {
        userId: user.id,
        athleteId,
      },
    });

    revalidatePath("/scout");
    return { saved: true, error: null };
  } catch (error) {
    return {
      saved: false,
      error:
        error instanceof Error ? error.message : "Failed to save athlete",
    };
  }
}
