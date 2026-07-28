"use client";

import { useState, useMemo } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import type { ConversationWithParticipants } from "@/types";

interface ConversationListProps {
  conversations: ConversationWithParticipants[];
  activeConversationId?: string;
  onSelect: (id: string) => void;
  currentUserId: string;
}

export function ConversationList({
  conversations,
  activeConversationId,
  onSelect,
  currentUserId,
}: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((conv) => {
      const other = conv.participants.find(
        (p: { user: { id: string; name: string | null } }) => p.user.id !== currentUserId
      );
      return other?.user.name?.toLowerCase().includes(q);
    });
  }, [conversations, searchQuery, currentUserId]);

  return (
    <>
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Messages</h2>
        <div className="mt-2">
          <Input
            icon={Search}
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            inputClassName="h-9 bg-card border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="py-1">
          {filteredConversations.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? "No conversations found"
                  : "No conversations yet"}
              </p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const other = conv.participants.find(
                (p: { user: { id: string; name: string | null } }) => p.user.id !== currentUserId
              );
              if (!other) return null;

              const lastMessage = conv.lastMessage;
              const isActive = conv.id === activeConversationId;

              let timeAgo = "";
              if (lastMessage) {
                try {
                  timeAgo = formatDistanceToNowStrict(
                    new Date(lastMessage.createdAt),
                    { addSuffix: false }
                  );
                } catch {
                  timeAgo = "";
                }
              }

              return (
                <button
                  key={conv.id}
                  onClick={() => onSelect(conv.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50",
                    isActive && "bg-primary/10 hover:bg-primary/15"
                  )}
                >
                  <Avatar
                    src={other.user.avatarUrl ?? undefined}
                    alt={other.user.name ?? "User"}
                    size="md"
                    fallback={other.user.name ?? "U"}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-sm font-medium truncate",
                          isActive ? "text-primary" : "text-foreground"
                        )}
                      >
                        {other.user.name ?? "Unnamed User"}
                      </span>
                      {timeAgo && (
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                          {timeAgo}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {lastMessage
                        ? lastMessage.senderId === currentUserId
                          ? `You: ${lastMessage.content}`
                          : lastMessage.content
                        : "Start a conversation"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </>
  );
}
