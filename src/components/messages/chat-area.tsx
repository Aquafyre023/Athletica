"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, Send, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import type { MessageWithSender } from "@/types";

interface ChatAreaProps {
  conversationId: string;
  messages: MessageWithSender[];
  currentUserId: string;
  otherUser: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
  };
  onSend: (content: string) => void;
  onBack: () => void;
  onDelete?: (messageId: string) => void;
  loading?: boolean;
}

export function ChatArea({
  conversationId,
  messages,
  currentUserId,
  otherUser,
  onSend,
  onBack,
  onDelete,
  loading = false,
}: ChatAreaProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  }, [input]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const roleLabel =
    otherUser.role.charAt(0) + otherUser.role.slice(1).toLowerCase();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
        <button
          onClick={onBack}
          className="md:hidden p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar
          src={otherUser.avatarUrl ?? undefined}
          alt={otherUser.name ?? "User"}
          size="sm"
          fallback={otherUser.name ?? "U"}
        />
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {otherUser.name ?? "Unnamed User"}
          </h3>
          <Badge variant="secondary" size="sm">
            {roleLabel}
          </Badge>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-sm text-muted-foreground">Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">
              Start a conversation with {otherUser.name ?? "this user"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isSent = msg.senderId === currentUserId;

              let timeAgo = "";
              try {
                timeAgo = formatDistanceToNowStrict(
                  new Date(msg.createdAt),
                  { addSuffix: false }
                );
              } catch {
                timeAgo = "";
              }

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex group",
                    isSent ? "justify-end items-end" : "justify-start"
                  )}
                >
                  {isSent && onDelete && (
                    <button
                      onClick={() => onDelete(msg.id)}
                      title="Delete message"
                      className="self-center mr-1.5 p-1 rounded-md text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-2xl px-4 py-2.5",
                      isSent
                        ? "bg-primary text-foreground rounded-br-md"
                        : "bg-secondary text-foreground rounded-bl-md"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </p>
                    <div
                      className={cn(
                        "flex items-center gap-1 mt-1",
                        isSent ? "justify-end" : "justify-start"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px]",
                          isSent ? "text-primary-foreground" : "text-muted-foreground"
                        )}
                      >
                        {timeAgo}
                      </span>
                      {isSent && msg.isRead && (
                        <span className="text-[10px] text-primary-foreground">✓</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      <div className="px-4 py-3 border-t border-border bg-card">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent max-h-[120px]"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className={cn(
              "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
              input.trim()
                ? "bg-primary text-foreground hover:bg-primary/80"
                : "bg-secondary text-muted-foreground cursor-not-allowed"
            )}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
