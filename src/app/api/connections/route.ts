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
  const status = searchParams.get("status");

  try {
    const where: Record<string, unknown> = {
      OR: [
        { requesterId: user.id },
        { receiverId: user.id },
      ],
    };

    if (status) {
      where.status = status;
    }

    const connections = await prisma.connection.findMany({
      where,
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

    return NextResponse.json({ data: connections });
  } catch (error) {
    console.error("Connections fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch connections" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { receiverId } = body;

  if (!receiverId) {
    return NextResponse.json({ error: "receiverId is required" }, { status: 400 });
  }

  if (user.id === receiverId) {
    return NextResponse.json(
      { error: "Cannot connect with yourself" },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: user.id, receiverId },
          { requesterId: receiverId, receiverId: user.id },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Connection already exists" },
        { status: 400 }
      );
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
        content: `${user.user_metadata?.name ?? "Someone"} wants to connect with you`,
        relatedUserId: user.id,
      },
    });

    return NextResponse.json({ data: connection }, { status: 201 });
  } catch (error) {
    console.error("Connection creation error:", error);
    return NextResponse.json(
      { error: "Failed to send connection request" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { connectionId, action } = body;

  if (!connectionId || !action) {
    return NextResponse.json(
      { error: "connectionId and action are required" },
      { status: 400 }
    );
  }

  if (action !== "accept" && action !== "decline") {
    return NextResponse.json(
      { error: "Action must be 'accept' or 'decline'" },
      { status: 400 }
    );
  }

  try {
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    if (connection.receiverId !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    if (connection.status !== "PENDING") {
      return NextResponse.json(
        { error: "Invalid connection status" },
        { status: 400 }
      );
    }

    const newStatus = action === "accept" ? "ACCEPTED" : "DECLINED";

    const updated = await prisma.connection.update({
      where: { id: connectionId },
      data: { status: newStatus },
      include: {
        requester: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
    });

    if (action === "accept") {
      await prisma.notification.create({
        data: {
          userId: connection.requesterId,
          type: "CONNECTION_ACCEPTED",
          title: "Connection Accepted",
          content: `${user.user_metadata?.name ?? "Someone"} accepted your connection request`,
          relatedUserId: user.id,
        },
      });
    }

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("Connection update error:", error);
    return NextResponse.json(
      { error: "Failed to update connection" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const connectionId = searchParams.get("connectionId");

  if (!connectionId) {
    return NextResponse.json(
      { error: "connectionId is required" },
      { status: 400 }
    );
  }

  try {
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    if (connection.requesterId !== user.id && connection.receiverId !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    await prisma.connection.delete({ where: { id: connectionId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Connection deletion error:", error);
    return NextResponse.json(
      { error: "Failed to remove connection" },
      { status: 500 }
    );
  }
}
