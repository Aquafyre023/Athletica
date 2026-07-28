"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type { NotificationWithRelations } from "@/types";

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

export async function getNotifications(limit = 50) {
  try {
    const user = await getCurrentUser();
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      include: {
        relatedUser: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return { data: notifications as NotificationWithRelations[], error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch notifications",
    };
  }
}

export async function getUnreadNotificationCount() {
  try {
    const user = await getCurrentUser();
    const count = await prisma.notification.count({
      where: { userId: user.id, isRead: false },
    });

    return { data: count, error: null };
  } catch (error) {
    return {
      data: 0,
      error: error instanceof Error ? error.message : "Failed to fetch count",
    };
  }
}

export async function markAsRead(notificationId: string) {
  try {
    const user = await getCurrentUser();
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) throw new Error("Notification not found");
    if (notification.userId !== user.id) throw new Error("Not authorized");

    await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    revalidatePath("/notifications");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to mark as read",
    };
  }
}

export async function markAllAsRead() {
  try {
    const user = await getCurrentUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });

    revalidatePath("/notifications");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to mark all as read",
    };
  }
}

export async function deleteNotification(notificationId: string) {
  try {
    const user = await getCurrentUser();
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) throw new Error("Notification not found");
    if (notification.userId !== user.id) throw new Error("Not authorized");

    await prisma.notification.delete({ where: { id: notificationId } });
    revalidatePath("/notifications");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to delete notification",
    };
  }
}
