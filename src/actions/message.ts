"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type { ConversationWithParticipants, MessageWithSender } from "@/types";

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

export async function getConversations(): Promise<{
  data: ConversationWithParticipants[];
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();
    const participations = await prisma.conversationParticipant.findMany({
      where: { userId: user.id },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, name: true, avatarUrl: true, role: true },
                },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1,
              include: {
                sender: { select: { id: true, name: true, avatarUrl: true } },
              },
            },
          },
        },
      },
      orderBy: { conversation: { updatedAt: "desc" } },
    });

    const conversations = (participations as any[])
      .map((p: any) => ({
        ...p.conversation,
        lastMessage: p.conversation.messages[0] ?? undefined,
      }))
      .sort((a: any, b: any) => {
        const aTime = a.lastMessage?.createdAt ?? a.createdAt;
        const bTime = b.lastMessage?.createdAt ?? b.createdAt;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      }) as ConversationWithParticipants[];

    return { data: conversations, error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch conversations",
    };
  }
}

export async function getOrCreateConversation(otherUserId: string): Promise<{
  data: { conversationId: string } | null;
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();

    const existingParticipation = await prisma.conversationParticipant.findFirst({
      where: {
        userId: user.id,
        conversation: {
          participants: {
            some: { userId: otherUserId },
          },
        },
      },
      select: { conversationId: true },
    });

    if (existingParticipation) {
      return { data: { conversationId: existingParticipation.conversationId }, error: null };
    }

    const conversation = await prisma.conversation.create({
      data: {
        participants: {
          create: [{ userId: user.id }, { userId: otherUserId }],
        },
      },
    });

    return { data: { conversationId: conversation.id }, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to create conversation",
    };
  }
}

export async function getConversationMessages(
  conversationId: string
): Promise<{
  data: MessageWithSender[];
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();

    const participation = await prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: { conversationId, userId: user.id },
      },
    });

    if (!participation) throw new Error("Not a participant in this conversation");

    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return { data: messages as MessageWithSender[], error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch messages",
    };
  }
}

export async function getUserById(userId: string): Promise<{
  data: { id: string; name: string | null; avatarUrl: string | null; role: string } | null;
  error: string | null;
}> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, avatarUrl: true, role: true },
    });
    return { data: user, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch user",
    };
  }
}

export async function sendMessage(conversationId: string, content: string): Promise<{
  data: MessageWithSender | null;
  error: string | null;
}> {  try {
    const user = await getCurrentUser();

    const participation = await prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: { conversationId, userId: user.id },
      },
    });

    if (!participation) throw new Error("Not a participant in this conversation");

    const conversation = await prisma.conversationParticipant.findMany({
      where: { conversationId },
    });

    const otherParticipant = conversation.find((p: { userId: string }) => p.userId !== user.id);
    if (!otherParticipant) throw new Error("No other participant found");

    const message = await prisma.message.create({
      data: {
        senderId: user.id,
        receiverId: otherParticipant.userId,
        conversationId,
        content,
      },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    await prisma.notification.create({
      data: {
        userId: otherParticipant.userId,
        type: "MESSAGE",
        title: "New Message",
        content: `${user.name ?? "Someone"} sent you a message`,
        relatedUserId: user.id,
      },
    });

    revalidatePath("/messages");
    return { data: message as MessageWithSender, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to send message",
    };
  }
}

export async function deleteMessage(messageId: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  try {
    const user = await getCurrentUser();

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      select: { id: true, senderId: true },
    });

    if (!message) throw new Error("Message not found");
    if (message.senderId !== user.id) {
      throw new Error("You can only delete messages you sent");
    }

    await prisma.message.delete({ where: { id: messageId } });

    revalidatePath("/messages");
    return { success: true, error: null };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete message",
    };
  }
}
