"use client";

import * as React from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MessagesClient } from "@/components/messages/messages-client";
import type { ConversationWithParticipants } from "@/types";

function MessagesSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
        <div className="flex h-[calc(100vh-4rem)] border border-border rounded-xl overflow-hidden bg-card">
          <div className="w-80 border-r border-border bg-card flex-shrink-0 flex-col">
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="h-16 rounded-lg bg-muted" />
              ))}
            </div>
          </div>
          <div className="flex-1 bg-background flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConversationPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.conversationId);

  const [conversations, setConversations] = React.useState<ConversationWithParticipants[]>([]);
  const [currentUserId, setCurrentUserId] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const { data: participations } = await supabase
        .from("conversation_participants")
        .select("conversationId")
        .eq("userId", user.id);
      if (!alive) return;

      let convs: any[] = [];
      const ids = (participations ?? []).map((p) => p.conversationId);

      if (id !== "new") {
        const { data: membership } = await supabase
          .from("conversation_participants")
          .select("id")
          .eq("conversationId", id)
          .eq("userId", user.id)
          .maybeSingle();
        if (!alive) return;
        if (!membership) {
          setNotFoundState(true);
          setLoading(false);
          return;
        }
      }

      if (ids.length > 0) {
        const { data } = await supabase
          .from("conversations")
          .select(
            "id, createdAt, updatedAt, participants:conversation_participants(user:userId(id, name, avatarUrl, role))"
          )
          .in("id", ids);
        if (!alive) return;

        const { data: messages } = await supabase
          .from("messages")
          .select("id, conversationId, content, createdAt, sender:senderId(id, name, avatarUrl)")
          .in("conversationId", ids)
          .order("createdAt", { ascending: false });
        if (!alive) return;

        const lastByConv: Record<string, any> = {};
        for (const m of messages ?? []) {
          if (!lastByConv[m.conversationId]) lastByConv[m.conversationId] = m;
        }

        convs = (data ?? []).map((c) => ({
          ...c,
          lastMessage: lastByConv[c.id] ?? undefined,
        }));
      }

      convs.sort((a, b) => {
        const aTime = new Date(a.lastMessage?.createdAt ?? a.createdAt).getTime();
        const bTime = new Date(b.lastMessage?.createdAt ?? b.createdAt).getTime();
        return bTime - aTime;
      });

      if (!alive) return;
      setConversations(convs as ConversationWithParticipants[]);
      setCurrentUserId(user.id);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [id, router]);

  if (notFoundState) notFound();

  if (loading) return <MessagesSkeleton />;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <MessagesClient
          initialConversations={conversations}
          currentUserId={currentUserId}
          initialConversationId={id === "new" ? undefined : id}
        />
      </div>
    </div>
  );
}
