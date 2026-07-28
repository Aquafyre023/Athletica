"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type { ConnectionWithUser } from "@/types";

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

export async function sendConnectionRequest(receiverId: string) {
  try {
    const user = await getCurrentUser();
    if (user.id === receiverId)
      return { data: null, error: "Cannot connect with yourself" };

    const existing = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: user.id, receiverId },
          { requesterId: receiverId, receiverId: user.id },
        ],
      },
    });

    if (existing) {
      return { data: null, error: "Connection already exists" };
    }

    const connection = await prisma.connection.create({
      data: {
        requesterId: user.id,
        receiverId,
        status: "PENDING",
      },
      include: {
        requester: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: "CONNECTION_REQUEST",
        title: "New Connection Request",
        content: `${user.name ?? "Someone"} wants to connect with you`,
        relatedUserId: user.id,
      },
    });

    revalidatePath("/network");
    revalidatePath(`/profile/${receiverId}`);
    return { data: connection, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to send connection request",
    };
  }
}

export async function acceptConnectionRequest(connectionId: string) {
  try {
    const user = await getCurrentUser();
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) throw new Error("Connection not found");
    if (connection.receiverId !== user.id) throw new Error("Not authorized");
    if (connection.status !== "PENDING") throw new Error("Invalid connection status");

    const updated = await prisma.connection.update({
      where: { id: connectionId },
      data: { status: "ACCEPTED" },
      include: {
        requester: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: connection.requesterId,
        type: "CONNECTION_ACCEPTED",
        title: "Connection Accepted",
        content: `${user.name ?? "Someone"} accepted your connection request`,
        relatedUserId: user.id,
      },
    });

    revalidatePath("/network");
    revalidatePath(`/profile/${connection.requesterId}`);
    return { data: updated, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to accept connection",
    };
  }
}

export async function declineConnectionRequest(connectionId: string) {
  try {
    const user = await getCurrentUser();
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) throw new Error("Connection not found");
    if (connection.receiverId !== user.id) throw new Error("Not authorized");

    await prisma.connection.update({
      where: { id: connectionId },
      data: { status: "DECLINED" },
    });

    revalidatePath("/network");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to decline connection",
    };
  }
}

export async function removeConnection(connectionId: string) {
  try {
    const user = await getCurrentUser();
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) throw new Error("Connection not found");
    if (connection.requesterId !== user.id && connection.receiverId !== user.id) {
      throw new Error("Not authorized");
    }

    await prisma.connection.delete({ where: { id: connectionId } });

    revalidatePath("/network");
    revalidatePath(`/profile/${connection.requesterId}`);
    revalidatePath(`/profile/${connection.receiverId}`);
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to remove connection",
    };
  }
}

export async function getConnections(): Promise<{
  data: ConnectionWithUser[];
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();
    const connections = await prisma.connection.findMany({
      where: {
        OR: [
          { requesterId: user.id, status: "ACCEPTED" },
          { receiverId: user.id, status: "ACCEPTED" },
        ],
      },
      include: {
        requester: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return { data: connections as ConnectionWithUser[], error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch connections",
    };
  }
}

export async function getPendingRequests(): Promise<{
  data: ConnectionWithUser[];
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();
    const requests = await prisma.connection.findMany({
      where: {
        receiverId: user.id,
        status: "PENDING",
      },
      include: {
        requester: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { data: requests as ConnectionWithUser[], error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch pending requests",
    };
  }
}

export async function getConnectionSuggestions(): Promise<{
  data: (import("@/types").User & { profile: { headline: string | null; skills: string[] } | null })[];
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();
    const existingConnections = await prisma.connection.findMany({
      where: {
        OR: [
          { requesterId: user.id },
          { receiverId: user.id },
        ],
      },
      select: { requesterId: true, receiverId: true },
    });

    const connectedIds = new Set<string>();
    connectedIds.add(user.id);
    existingConnections.forEach((c: { requesterId: string; receiverId: string }) => {
      connectedIds.add(c.requesterId);
      connectedIds.add(c.receiverId);
    });

    const suggestions = await prisma.user.findMany({
      where: {
        id: { notIn: Array.from(connectedIds) },
        isOnboarded: true,
      },
      include: {
        profile: {
          select: { headline: true, skills: true },
        },
      },
      take: 20,
      orderBy: { createdAt: "desc" },
    });

    return { data: suggestions, error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch suggestions",
    };
  }
}

export async function getConnectionStatus(
  otherUserId: string
): Promise<{
  data: { status: string | null; connectionId: string | null; isRequester: boolean } | null;
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();
    const connection = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: user.id, receiverId: otherUserId },
          { requesterId: otherUserId, receiverId: user.id },
        ],
      },
    });

    if (!connection) {
      return { data: { status: null, connectionId: null, isRequester: false }, error: null };
    }

    return {
      data: {
        status: connection.status,
        connectionId: connection.id,
        isRequester: connection.requesterId === user.id,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to get connection status",
    };
  }
}

export async function toggleFollow(targetUserId: string) {
  try {
    const user = await getCurrentUser();

    if (user.id === targetUserId) {
      return { data: null, error: "Cannot follow yourself" };
    }

    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: user.id,
          followingId: targetUserId,
        },
      },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      revalidatePath(`/profile/${targetUserId}`);
      return { data: { isFollowing: false }, error: null };
    }

    await prisma.follow.create({
      data: {
        followerId: user.id,
        followingId: targetUserId,
      },
    });

    revalidatePath(`/profile/${targetUserId}`);
    return { data: { isFollowing: true }, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to toggle follow",
    };
  }
}

export async function getFollowStatus(targetUserId: string) {
  try {
    const user = await getCurrentUser();

    const [isFollowing, followersCount, followingCount] = await Promise.all([
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: user.id,
            followingId: targetUserId,
          },
        },
      }).then(Boolean),
      prisma.follow.count({ where: { followingId: targetUserId } }),
      prisma.follow.count({ where: { followerId: targetUserId } }),
    ]);

    return {
      data: { isFollowing, followersCount, followingCount },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to get follow status",
    };
  }
}
