"use server";

import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function updatePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ error: string | null }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated" };

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) return { error: error.message };

    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to update password",
    };
  }
}

export async function deleteAccount(): Promise<{ error: string | null }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated" };

    await prisma.user.delete({ where: { id: user.id } });

    await supabase.auth.signOut();

    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to delete account",
    };
  }
}
