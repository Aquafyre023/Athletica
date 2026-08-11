"use client";

import { useState, useEffect, useCallback } from "react";
import { ConversationList } from "@/components/messages/conversation-list";
import { ChatArea } from "@/components/messages/chat-area";
import type { ConversationWithParticipants, MessageWithSender } from "@/types";
import {
  getConversations,
  getOrCreateConversation,
  getConversationMessages,
  sendMessage,
  getUserById,
  deleteMessage,
} from "@/actions/message";

interface MessagesClientProps {
  initialConversations: ConversationWithParticipants[];
  currentUserId: string;
  initialUserId?: string;
  initialConversationId?: string;
}

export function MessagesClient({
  initialConversations,
  currentUserId,
  initialUserId,
  initialConversationId,
}: MessagesClientProps) {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [otherUser, setOtherUser] = useState<{
    id: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
  } | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const selectConversation = useCallback(
    async (conversationId: string) => {
      setActiveConversationId(conversationId);
      setLoadingMessages(true);
      setShowChat(true);

      const result = await getConversationMessages(conversationId);
      if (!result.error && result.data) {
        setMessages(result.data);
      }

      const conv = conversations.find((c: ConversationWithParticipants) => c.id === conversationId);
      if (conv) {
        const other = conv.participants.find(
          (p: { user: { id: string; name: string | null; avatarUrl: string | null; role: string } }) => p.user.id !== currentUserId
        );
        if (other) {
          setOtherUser(other.user);
        }
      }

      setLoadingMessages(false);
    },
    [conversations, currentUserId]
  );

  useEffect(() => {
    if (initialConversationId && !activeConversationId) {
      selectConversation(initialConversationId);
    }
  }, [initialConversationId, activeConversationId, selectConversation]);

  useEffect(() => {
    if (initialUserId && !activeConversationId && !initialConversationId) {
      const findOrCreate = async () => {
        const existing = conversations.find((conv: ConversationWithParticipants) =>
          conv.participants.some((p: { user: { id: string } }) => p.user.id === initialUserId)
        );

        if (existing) {
          selectConversation(existing.id);
        } else {
          const result = await getOrCreateConversation(initialUserId);
          if (!result.error && result.data) {
            const userResult = await getUserById(initialUserId);
            if (!userResult.error && userResult.data) {
              setOtherUser(userResult.data);
            }
            setActiveConversationId(result.data.conversationId);
            setMessages([]);
            setShowChat(true);
          }
        }
      };
      findOrCreate();
    }
  }, [
    initialUserId,
    initialConversationId,
    activeConversationId,
    conversations,
    selectConversation,
  ]);

  const handleSend = async (content: string) => {
    if (!activeConversationId || !content.trim()) return;

    const result = await sendMessage(activeConversationId, content);
    if (!result.error && result.data) {
      setMessages((prev) => [...prev, result.data!]);

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? { ...conv, lastMessage: result.data! }
            : conv
        )
      );
    }
  };

  const handleBack = () => {
    setShowChat(false);
  };

  const handleDeleteMessage = async (messageId: string) => {
    const result = await deleteMessage(messageId);
    if (!result.success) return;

    setMessages((prev) => prev.filter((m) => m.id !== messageId));

    const convResult = await getConversations();
    if (!convResult.error) {
      setConversations(convResult.data);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] border border-border rounded-xl overflow-hidden bg-card">
      <div
        className={`w-80 border-r border-border bg-card flex-shrink-0 ${
          showChat ? "hidden md:flex" : "flex"
        } flex-col`}
      >
        <ConversationList
          conversations={conversations}
          activeConversationId={activeConversationId ?? undefined}
          onSelect={selectConversation}
          currentUserId={currentUserId}
        />
      </div>

      <div
        className={`flex-1 bg-background ${
          showChat ? "flex" : "hidden md:flex"
        } flex-col`}
      >
        {activeConversationId && otherUser ? (
          <ChatArea
            conversationId={activeConversationId}
            messages={messages}
            currentUserId={currentUserId}
            otherUser={otherUser}
            onSend={handleSend}
            onBack={handleBack}
            onDelete={handleDeleteMessage}
            loading={loadingMessages}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-secondary border border-border rounded-full flex items-center justify-center">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                Select a conversation
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Choose from existing conversations or start a new one
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
