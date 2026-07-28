import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { NetworkClient } from "@/components/network/network-client";

export default async function NetworkPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const [connections, pendingRequests, suggestions] = await Promise.all([
    prisma.connection.findMany({
      where: {
        OR: [
          { requesterId: user.id, status: "ACCEPTED" },
          { receiverId: user.id, status: "ACCEPTED" },
        ],
      },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
            location: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
            location: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.connection.findMany({
      where: { receiverId: user.id, status: "PENDING" },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
            location: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
            location: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: {
        id: {
          notIn: [
            user.id,
            ...(
              await prisma.connection.findMany({
                where: {
                  OR: [{ requesterId: user.id }, { receiverId: user.id }],
                },
                select: { requesterId: true, receiverId: true },
              })
            ).flatMap((c: { requesterId: string; receiverId: string }) => [c.requesterId, c.receiverId]),
          ],
        },
        isOnboarded: true,
      },
      include: {
        profile: { select: { headline: true, skills: true } },
        _count: {
          select: {
            sentConnections: {
              where: { status: "ACCEPTED" },
            },
          },
        },
      },
      take: 20,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <NetworkClient
          connections={connections}
          pendingRequests={pendingRequests}
          suggestions={suggestions}
          currentUserId={user.id}
        />
      </div>
    </div>
  );
}
